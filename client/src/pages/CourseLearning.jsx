
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const API_URL = 'http://localhost:5000/api'
const SERVER_URL = 'http://localhost:5000'

function CourseLearning() {
    const { courseId } = useParams()
    const navigate = useNavigate()

    const token = localStorage.getItem('token')

    const [lessons, setLessons] = useState([])
    const [courseMaterials, setCourseMaterials] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [selectedLesson, setSelectedLesson] = useState(null)

    const [enrollment, setEnrollment] = useState(null)
    const [completing, setCompleting] = useState(false)

    // Tải danh sách bài học và thông tin ghi danh
    const fetchLessons = async () => {
        try {
            setLoading(true)
            setError('')

            const [lessonResponse, enrollmentResponse, courseResponse] = await Promise.all([
                fetch(`${API_URL}/lessons/course/${courseId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),
                fetch(`${API_URL}/enrollments`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }),
                fetch(`${API_URL}/courses/${courseId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ])

            const lessonResult = await lessonResponse.json()
            const enrollmentResult = await enrollmentResponse.json()
            const courseResult = await courseResponse.json()

            if (!lessonResponse.ok) {
                throw new Error(
                    lessonResult.message || 'Không thể tải bài học'
                )
            }

            if (!enrollmentResponse.ok) {
                throw new Error(
                    enrollmentResult.message || 'Không thể tải tiến độ học tập'
                )
            }

            if (!courseResponse.ok) {
                throw new Error(
                    courseResult.message || 'Không thể tải tài liệu khóa học'
                )
            }

            const data = lessonResult.data || []
            setLessons(data)
            setCourseMaterials(courseResult.data?.materials || [])

            const currentEnrollment = (enrollmentResult.data || []).find(
                item =>
                    (item.course?._id || item.course) === courseId
            )

            setEnrollment(currentEnrollment || null)

            if (data.length > 0) {
                setSelectedLesson(previous => {
                    return data.find(
                        lesson => lesson._id === previous?._id
                    ) || data[0]
                })
            }

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchLessons()
    }, [courseId])

    // Đánh dấu bài học hoàn thành
    const handleCompleteLesson = async () => {
        if (!selectedLesson || !enrollment) return

        try {
            setCompleting(true)
            setError('')
            setMessage('')

            const response = await fetch(
                `${API_URL}/enrollments/${enrollment._id}/complete-lesson`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        lessonId: selectedLesson._id
                    })
                }
            )

            const result = await response.json()

            if (!response.ok) {
                throw new Error(
                    result.message || 'Không thể cập nhật tiến độ'
                )
            }

            setEnrollment(result.data)
            setMessage(result.message || 'Đã hoàn thành bài học!')

        } catch (err) {
            setError(err.message)
        } finally {
            setCompleting(false)
        }
    }

    // Danh sách ID bài học đã hoàn thành
    const completedLessons = enrollment?.completedLessons || []

    const isLessonCompleted = (lessonId) => {
        return completedLessons.some(
            item => (item?._id || item).toString() === lessonId.toString()
        )
    }

    // Gom bài học theo chương
    const groupedLessons = [...lessons]
        .sort((a, b) => {
            if (a.chapterOrder !== b.chapterOrder) {
                return a.chapterOrder - b.chapterOrder
            }

            return a.lessonOrder - b.lessonOrder
        })
        .reduce((groups, lesson) => {
            let chapter = groups.find(
                item => item.order === lesson.chapterOrder
            )

            if (!chapter) {
                chapter = {
                    order: lesson.chapterOrder,
                    title: lesson.chapterTitle,
                    lessons: []
                }

                groups.push(chapter)
            }

            chapter.lessons.push(lesson)

            return groups
        }, [])

    const progress = enrollment?.progress || 0

    return (
        <div className="dashboard-content">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3>Khu vực học tập</h3>
                    <p className="text-muted">
                        Nội dung và bài học của khóa học
                    </p>
                </div>

                <button
                    className="btn btn-outline-secondary"
                    onClick={() => navigate('/courses')}
                >
                    Quay lại khóa học
                </button>
            </div>

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {message && (
                <div className="alert alert-success">
                    {message}
                </div>
            )}

            {loading ? (
                <p>Đang tải nội dung khóa học...</p>
            ) : lessons.length === 0 ? (
                <div className="alert alert-info">
                    Khóa học chưa có bài học được xuất bản.
                </div>
            ) : (
                <>
                    {/* Tiến độ học tập */}
                    <div className="card shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between mb-2">
                                <strong>Tiến độ học tập</strong>
                                <strong>{progress}%</strong>
                            </div>

                            <div
                                className="progress"
                                style={{ height: '12px' }}
                            >
                                <div
                                    className="progress-bar bg-success"
                                    role="progressbar"
                                    style={{ width: `${progress}%` }}
                                    aria-valuenow={progress}
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                />
                            </div>

                            <small className="text-muted">
                                Đã hoàn thành {completedLessons.length}/{lessons.length} bài học
                            </small>
                        </div>
                    </div>

                    <div className="row g-4">

                        {/* Danh sách chương và bài học */}
                        <div className="col-lg-4">
                            <div className="card shadow-sm">
                                <div className="card-header fw-bold">
                                    Nội dung khóa học
                                </div>

                                <div className="card-body">
                                    {groupedLessons.map(chapter => (
                                        <div key={chapter.order} className="mb-3">
                                            <h6 className="text-primary fw-bold">
                                                {chapter.title}
                                            </h6>

                                            {chapter.lessons.map(lesson => (
                                                <button
                                                    key={lesson._id}
                                                    type="button"
                                                    className={`btn w-100 text-start mb-2 ${
                                                        selectedLesson?._id === lesson._id
                                                            ? 'btn-primary'
                                                            : 'btn-outline-secondary'
                                                    }`}
                                                    onClick={() => {
                                                        setSelectedLesson(lesson)
                                                        setMessage('')
                                                    }}
                                                >
                                                    {isLessonCompleted(lesson._id) && '✓ '}
                                                    {lesson.title}
                                                </button>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Nội dung bài học */}
                        <div className="col-lg-8">
                            <div className="card shadow-sm">
                                <div className="card-body p-4">

                                    {selectedLesson && (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                                                <h4 className="mb-3">
                                                    {selectedLesson.title}
                                                </h4>

                                                {isLessonCompleted(selectedLesson._id) && (
                                                    <span className="badge bg-success">
                                                        Đã hoàn thành
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-muted">
                                                {selectedLesson.chapterTitle}
                                                {' · '}
                                                {selectedLesson.duration} phút
                                            </p>

                                            <hr />

                                            <div className="mb-4">
                                                {selectedLesson.content || (
                                                    <p className="text-muted">
                                                        Chưa có nội dung mô tả.
                                                    </p>
                                                )}
                                            </div>

                                            {selectedLesson.type === 'video' &&
                                                selectedLesson.url && (
                                                    <div className="ratio ratio-16x9 mb-3">
                                                        <iframe
                                                            src={selectedLesson.url}
                                                            title={selectedLesson.title}
                                                            allowFullScreen
                                                        />
                                                    </div>
                                                )}

                                            {selectedLesson.type === 'pdf' &&
                                                selectedLesson.url && (
                                                    <iframe
                                                        src={selectedLesson.url}
                                                        title={selectedLesson.title}
                                                        width="100%"
                                                        height="600"
                                                    />
                                                )}

                                            {selectedLesson.type === 'reading' &&
                                                selectedLesson.url && (
                                                    <a
                                                        href={selectedLesson.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn btn-outline-primary mb-3"
                                                    >
                                                        Mở tài liệu học tập
                                                    </a>
                                                )}

                                            <hr />

                                            <button
                                                className="btn btn-success"
                                                disabled={
                                                    completing ||
                                                    isLessonCompleted(selectedLesson._id) ||
                                                    enrollment?.status !== 'active'
                                                }
                                                onClick={handleCompleteLesson}
                                            >
                                                {completing
                                                    ? 'Đang cập nhật...'
                                                    : isLessonCompleted(selectedLesson._id)
                                                        ? 'Đã hoàn thành bài học'
                                                        : 'Đánh dấu hoàn thành'}
                                            </button>
                                        </>
                                    )}

                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Tài liệu khóa học */}
                    <div className="card shadow-sm mt-4">
                        <div className="card-header fw-bold">
                            Tài liệu khóa học
                        </div>
                        <div className="card-body">
                            {courseMaterials.length === 0 ? (
                                <p className="text-muted mb-0">
                                    Khóa học hiện chưa có tài liệu đính kèm.
                                </p>
                            ) : (
                                <div className="list-group">
                                    {courseMaterials.map((material, index) => {
                                        const materialUrl = material.url?.startsWith('http')
                                            ? material.url
                                            : `${SERVER_URL}${material.url || ''}`

                                        return (
                                            <div
                                                key={material._id || index}
                                                className="list-group-item d-flex justify-content-between align-items-center flex-wrap gap-3"
                                            >
                                                <div>
                                                    <h6 className="mb-1">
                                                        {material.title}
                                                    </h6>
                                                    <small className="text-muted">
                                                        {(material.type || 'other').toUpperCase()}
                                                        {material.description
                                                            ? ` · ${material.description}`
                                                            : ''}
                                                    </small>
                                                </div>

                                                {material.url && (
                                                    <a
                                                        href={materialUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn btn-outline-primary btn-sm"
                                                    >
                                                        Mở tài liệu
                                                    </a>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

export default CourseLearning
