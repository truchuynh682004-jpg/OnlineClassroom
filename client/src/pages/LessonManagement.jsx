
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const API_URL = 'http://localhost:5000/api'

function LessonManagement() {
  const { courseId } = useParams()
  const navigate = useNavigate()

  const token = localStorage.getItem('token')

const [lessons, setLessons] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')
const [message, setMessage] = useState('')

// Quản lý trạng thái đóng/mở chương
const [expandedChapters, setExpandedChapters] = useState({})

// Trạng thái form tạo bài học
const [showForm, setShowForm] = useState(false)
const [saving, setSaving] = useState(false)
const [editingId, setEditingId] = useState(null)

// Dữ liệu bài học
const [form, setForm] = useState({
    chapterTitle: '',
    chapterOrder: 1,
    title: '',
    content: '',
    type: 'reading',
    url: '',
    lessonOrder: 1,
    duration: 15,
    status: 'published'
})

  const fetchLessons = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `${API_URL}/lessons/course/${courseId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Không thể tải danh sách bài học'
        )
      }

      setLessons(result.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Thay đổi dữ liệu form
const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
        ...previous,
        [name]: value
    }))
}

// Tạo bài học mới

const handleCreateLesson = async (e) => {
    e.preventDefault()

    try {
        setSaving(true)
        setError('')
        setMessage('')

        // Kiểm tra đang tạo mới hay chỉnh sửa
        const isEditing = Boolean(editingId)

        const response = await fetch(
            isEditing
                ? `${API_URL}/lessons/${editingId}`
                : `${API_URL}/lessons`,
            {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
body: JSON.stringify({
    ...form,
    ...(isEditing ? {} : { course: courseId }),
    chapterOrder: Number(form.chapterOrder),
    lessonOrder: Number(form.lessonOrder),
    duration: Number(form.duration)
})
            }
        )

        const result = await response.json()

        if (!response.ok) {
            throw new Error(
                result.message || 'Không thể lưu bài học'
            )
        }

        // Thông báo kết quả
        setMessage(
            isEditing
                ? 'Cập nhật bài học thành công!'
                : 'Tạo bài học thành công!'
        )

        // Đặt lại form
        setForm({
            chapterTitle: '',
            chapterOrder: 1,
            title: '',
            content: '',
            type: 'reading',
            url: '',
            lessonOrder: 1,
            duration: 15,
            status: 'published'
        })

        setEditingId(null)
        setShowForm(false)

        await fetchLessons()

    } catch (err) {
        setError(err.message)
    } finally {
        setSaving(false)
    }
}


// Mở form chỉnh sửa bài học
const handleEditLesson = (lesson) => {
    setForm({
        chapterTitle: lesson.chapterTitle || '',
        chapterOrder: lesson.chapterOrder || 1,
        title: lesson.title || '',
        content: lesson.content || '',
        type: lesson.type || 'reading',
        url: lesson.url || '',
        lessonOrder: lesson.lessonOrder || 1,
        duration: lesson.duration ?? 0,
        status: lesson.status || 'draft'
    })

    setEditingId(lesson._id)
    setError('')
    setMessage('')
    setShowForm(true)
}

// Xóa bài học
const handleDeleteLesson = async (lessonId) => {
    const confirmed = window.confirm(
        'Bạn có chắc chắn muốn xóa bài học này không?'
    )

    if (!confirmed) return

    try {
        setError('')
        setMessage('')

        const response = await fetch(
            `${API_URL}/lessons/${lessonId}`,
            {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const result = await response.json()

        if (!response.ok) {
            throw new Error(
                result.message || 'Không thể xóa bài học'
            )
        }

        setMessage('Xóa bài học thành công!')

        await fetchLessons()

    } catch (err) {
        setError(err.message)
    }
}
  useEffect(() => {
    fetchLessons()
  }, [courseId])

  // Gom bài học theo chương
const groupedLessons = [...lessons]
    .sort((a, b) => {
        if (a.chapterOrder !== b.chapterOrder) {
            return a.chapterOrder - b.chapterOrder
        }

        return a.lessonOrder - b.lessonOrder
    })
    .reduce((groups, lesson) => {
        const chapterKey = `${lesson.chapterOrder}-${lesson.chapterTitle}`

        let chapter = groups.find(
            (item) => item.key === chapterKey
        )

        if (!chapter) {
            chapter = {
                key: chapterKey,
                title: lesson.chapterTitle,
                order: lesson.chapterOrder,
                lessons: []
            }

            groups.push(chapter)
        }

        chapter.lessons.push(lesson)

        return groups
    }, [])

// Đóng hoặc mở chương
const toggleChapter = (chapterKey) => {
    setExpandedChapters((previous) => ({
        ...previous,
        [chapterKey]: !previous[chapterKey]
    }))
}

  return (
    <div className="dashboard-content">

      {/* Thông báo */}
      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Nút thêm bài học */}
      <div className="d-flex justify-content-end mb-3">
        <button
          className="btn btn-primary"
          onClick={() => {
            setError('')
            setMessage('')
            setShowForm(true)
          }}
        >
          + Thêm bài học
        </button>
      </div>

      {/* Form tạo bài học */}
      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
    {editingId ? 'Cập nhật bài học' : 'Thêm bài học mới'}
</h5>
          </div>

          <form onSubmit={handleCreateLesson}>
            <div className="card-body">

              <div className="mb-3">
                <label className="form-label">Tên chương *</label>
                <input
                  type="text"
                  name="chapterTitle"
                  className="form-control"
                  value={form.chapterTitle}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Thứ tự chương *</label>
                  <input
                    type="number"
                    name="chapterOrder"
                    className="form-control"
                    min="1"
                    value={form.chapterOrder}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Thứ tự bài học *</label>
                  <input
                    type="number"
                    name="lessonOrder"
                    className="form-control"
                    min="1"
                    value={form.lessonOrder}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Tên bài học *</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Nội dung bài học</label>
                <textarea
                  name="content"
                  className="form-control"
                  rows="4"
                  value={form.content}
                  onChange={handleChange}
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Loại nội dung</label>
                  <select
                    name="type"
                    className="form-select"
                    value={form.type}
                    onChange={handleChange}
                  >
                    <option value="reading">Tài liệu đọc</option>
                    <option value="video">Video</option>
                    <option value="pdf">PDF</option>
                    <option value="other">Khác</option>
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Thời lượng (phút)</label>
                  <input
                    type="number"
                    name="duration"
                    className="form-control"
                    min="0"
                    value={form.duration}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Đường dẫn tài liệu / video</label>
                <input
                  type="text"
                  name="url"
                  className="form-control"
                  value={form.url}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Trạng thái</label>
                <select
                  name="status"
                  className="form-select"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="draft">Lưu nháp</option>
                  <option value="published">Xuất bản</option>
                </select>
              </div>

            </div>

            <div className="card-footer bg-white d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving
    ? 'Đang lưu...'
    : editingId
        ? 'Cập nhật bài học'
        : 'Lưu bài học'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3>Quản lý bài học</h3>
          <p className="text-muted">
            Quản lý chương và nội dung bài học của khóa học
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

      {loading ? (
        <p>Đang tải danh sách bài học...</p>
      ) : lessons.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h5>Chưa có bài học nào</h5>
            <p className="text-muted">
              Khóa học này chưa có nội dung bài học.
            </p>
          </div>
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="card-body">

{groupedLessons.length > 0 ? (
    groupedLessons.map((chapter) => (
        <div
            key={chapter.key}
            className="card border-0 shadow-sm mb-4"
        >
            {/* Tiêu đề chương */}
<div
    className="card-header bg-light d-flex justify-content-between align-items-center py-3"
    role="button"
    onClick={() => toggleChapter(chapter.key)}
    style={{ cursor: 'pointer' }}
>
    <h5 className="mb-0 fw-bold text-primary">
        {chapter.title}
    </h5>

    <div className="d-flex align-items-center gap-3">
        <span className="badge bg-primary">
            {chapter.lessons.length} bài học
        </span>

        <span className="text-primary">
            {expandedChapters[chapter.key] ? '▲' : '▼'}
        </span>
    </div>
</div>

            {/* Danh sách bài học trong chương */}
{expandedChapters[chapter.key] !== false && (
    <div className="card-body">
        {chapter.lessons.map((lesson, index) => (
                    <div
                        key={lesson._id}
                        className="border rounded p-3 mb-3"
                    >
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                            <div>
                                <h6 className="fw-bold mb-2">
                                    Bài {lesson.lessonOrder}: {lesson.title}
                                </h6>

                                <p className="text-muted mb-1">
                                    Loại nội dung: {lesson.type === 'reading'
                                        ? 'Tài liệu đọc'
                                        : lesson.type === 'video'
                                        ? 'Video'
                                        : lesson.type === 'pdf'
                                        ? 'PDF'
                                        : 'Khác'}
                                </p>

                                <p className="text-muted mb-1">
                                    Thời lượng: {lesson.duration} phút
                                </p>

                                <p className="text-muted mb-0">
                                    Trạng thái: {lesson.status === 'published'
                                        ? 'Đã xuất bản'
                                        : 'Bản nháp'}
                                </p>
                            </div>

                            <div className="d-flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-sm btn-warning"
                                    onClick={() => handleEditLesson(lesson)}
                                >
                                    Sửa
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-sm btn-danger"
                                    onClick={() => handleDeleteLesson(lesson._id)}
                                >
                                    Xóa
                                </button>
                            </div>
                        </div>

                        {lesson.content && (
                            <div className="mt-3 p-3 bg-light rounded">
                                <small className="text-muted fw-semibold">
                                    Nội dung bài học
                                </small>
                                <p className="mb-0 mt-1">
                                    {lesson.content}
                                </p>
                            </div>
                        )}

                        {lesson.url && (
                            <div className="mt-2">
                                <a
                                    href={lesson.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Xem tài liệu / video
                                </a>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            )}
        </div>
    ))
) : (
    <div className="card border-0 shadow-sm">
        <div className="card-body text-center py-5">
            <h5>Chưa có bài học nào</h5>
            <p className="text-muted mb-0">
                Khóa học này chưa có nội dung bài học.
            </p>
        </div>
    </div>
)}

          </div>
        </div>
      )}
    </div>
  )
}

export default LessonManagement
