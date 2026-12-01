
import { useEffect, useState } from 'react'

function Assignments() {
  const [assignments, setAssignments] = useState([])
  const [courses, setCourses] = useState([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showSubmitModal, setShowSubmitModal] = useState(false)
const [selectedAssignment, setSelectedAssignment] = useState(null)
const [submissionContent, setSubmissionContent] = useState('')
const [submissionFiles, setSubmissionFiles] = useState([])
const [submitting, setSubmitting] = useState(false)
const [submissionError, setSubmissionError] = useState('')
const [showSubmissionsModal, setShowSubmissionsModal] = useState(false)
const [submissions, setSubmissions] = useState([])
const [mySubmissions, setMySubmissions] = useState([])
const [showGradeModal, setShowGradeModal] = useState(false)
const [selectedSubmission, setSelectedSubmission] = useState(null)
const [gradeScore, setGradeScore] = useState('')
const [gradeFeedback, setGradeFeedback] = useState('')
const [grading, setGrading] = useState(false)

  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const token = localStorage.getItem('token')

const [formData, setFormData] = useState({
  title: '',
  description: '',
  courseId: '',
  dueDate: '',
  maxScore: 10,
  submissionTypes: ['text', 'file'],
  status: 'draft'
})

const [saving, setSaving] = useState(false)
const [formError, setFormError] = useState('')

  const roleNames = {
    admin: 'Quản trị viên',
    teacher: 'Giảng viên',
    student: 'Sinh viên'
  }
const getSubmissionForAssignment = (assignmentId) => {
  return mySubmissions.find((submission) => {
    const submittedAssignmentId =
      submission.assignment?._id || submission.assignment

    return String(submittedAssignmentId) === String(assignmentId)
  })
}

const loadAssignments = async () => {
  try {
    setLoading(true)
    setError('')

    // Lấy danh sách bài tập
    const response = await fetch(
      'http://localhost:5000/api/assignments',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Không thể tải danh sách bài tập')
    }

    const assignmentList = Array.isArray(data)
      ? data
      : Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.assignments)
          ? data.assignments
          : []

    setAssignments(assignmentList)

    // Chỉ sinh viên mới tải danh sách bài nộp của bản thân
    if (user.role === 'student') {
      const submissionResponse = await fetch(
        'http://localhost:5000/api/submissions/my-submissions',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const submissionData = await submissionResponse.json()

      if (!submissionResponse.ok) {
        throw new Error(
          submissionData.message || 'Không thể tải danh sách bài đã nộp'
        )
      }

      setMySubmissions(
        Array.isArray(submissionData)
          ? submissionData
          : Array.isArray(submissionData.data)
            ? submissionData.data
            : Array.isArray(submissionData.submissions)
              ? submissionData.submissions
              : []
      )
    } else {
      setMySubmissions([])
    }

  } catch (err) {
    setError(err.message || 'Có lỗi xảy ra khi tải bài tập')
  } finally {
    setLoading(false)
  }
}


const loadCourses = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/courses', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Không thể tải danh sách khóa học')
    }

    setCourses(result.data || [])
  } catch (err) {
    console.error('Load courses error:', err)
    setError(err.message)
  }
}

const handleCreateAssignment = async (e) => {
  e.preventDefault()

  try {
    setSaving(true)
    setFormError('')

    const response = await fetch(
      'http://localhost:5000/api/assignments',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Không thể tạo bài tập')
    }

    alert('Tạo bài tập thành công!')

    setShowCreateModal(false)

    setFormData({
      title: '',
      description: '',
      courseId: '',
      dueDate: '',
      maxScore: 10,
      submissionTypes: ['text', 'file'],
      status: 'draft'
    })

    await loadAssignments()

  } catch (err) {
    setFormError(err.message)
  } finally {
    setSaving(false)
  }
}


const handleSubmitAssignment = async (e) => {
  e.preventDefault()

  try {
    setSubmitting(true)
    setSubmissionError('')

    if (!submissionContent.trim() && submissionFiles.length === 0) {
      setSubmissionError('Vui lòng nhập nội dung hoặc chọn tệp bài làm')
      return
    }

    const formData = new FormData()

    formData.append('assignmentId', selectedAssignment._id)
    formData.append('content', submissionContent)

    submissionFiles.forEach(file => {
      formData.append('files', file)
    })

    const response = await fetch(
      'http://localhost:5000/api/submissions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || 'Không thể nộp bài')
    }

    alert('Nộp bài thành công!')

    setShowSubmitModal(false)
    setSelectedAssignment(null)
    setSubmissionContent('')
    setSubmissionFiles([])
    setSubmissionError('')

  } catch (err) {
    setSubmissionError(err.message)
  } finally {
    setSubmitting(false)
  }
}


const loadSubmissions = async (assignment) => {
  try {
    setSelectedAssignment(assignment)
    setSubmissions([])
    setShowSubmissionsModal(true)

    const response = await fetch(
      `http://localhost:5000/api/submissions/assignment/${assignment._id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Không thể tải danh sách bài nộp')
    }

    setSubmissions(
      Array.isArray(data)
        ? data
        : Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.submissions)
            ? data.submissions
            : []
    )
  } catch (error) {
    alert(error.message)
  }
}


const handleGradeSubmission = async (e) => {
  e.preventDefault()

  try {
    setGrading(true)

    if (
      gradeScore === '' ||
      Number(gradeScore) < 0 ||
      Number(gradeScore) > Number(selectedAssignment.maxScore)
    ) {
      alert(`Điểm phải từ 0 đến ${selectedAssignment.maxScore}`)
      return
    }

    const response = await fetch(
      `http://localhost:5000/api/submissions/${selectedSubmission._id}/grade`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          score: Number(gradeScore),
          feedback: gradeFeedback
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Không thể chấm điểm')
    }

    alert('Chấm điểm thành công!')

    setShowGradeModal(false)
    setSelectedSubmission(null)
    setGradeScore('')
    setGradeFeedback('')

    await loadSubmissions(selectedAssignment)

  } catch (error) {
    alert(error.message)
  } finally {
    setGrading(false)
  }
}


useEffect(() => {
  loadAssignments()
  loadCourses()
}, [])

  const filteredAssignments = assignments.filter(item => {
    const keyword = search.toLowerCase()

    const matchesSearch =
      item.title?.toLowerCase().includes(keyword) ||
      item.course?.title?.toLowerCase().includes(keyword)

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const formatDate = (date) => {
    if (!date) return 'Chưa xác định'

    return new Date(date).toLocaleDateString('vi-VN')
  }

  const statusLabels = {
    draft: 'Bản nháp',
    published: 'Đang giao',
    closed: 'Đã đóng'
  }

  return (
    <div className="container-fluid py-4">

      {/* PAGE HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Quản lý bài tập</h3>
          <p className="text-muted mb-0">
            Xin chào, {user.fullName || user.name || user.email}
            {' '}({roleNames[user.role] || user.role})
          </p>
        </div>

<div className="d-flex gap-2">
{user.role === 'teacher' && (
  <button
    className="btn btn-primary"
    onClick={() => setShowCreateModal(true)}
  >
    + Tạo bài tập
  </button>
)}

  <button
    className="btn btn-outline-primary"
    onClick={() => {
      loadAssignments()
      loadCourses()
    }}
  >
    ↻ Làm mới
  </button>
</div>
      </div>

      {/* STATISTICS */}
      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">Tổng số bài tập</p>
              <h3 className="fw-bold mb-0">{assignments.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">Đang giao</p>
              <h3 className="fw-bold text-success mb-0">
                {assignments.filter(item => item.status === 'published').length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">Bản nháp</p>
              <h3 className="fw-bold text-secondary mb-0">
                {assignments.filter(item => item.status === 'draft').length}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* FILTER */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">

            <div className="col-md-8">
              <input
                type="text"
                className="form-control"
                placeholder="Tìm theo tên bài tập hoặc khóa học..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <select
                className="form-select"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="draft">Bản nháp</option>
                <option value="published">Đang giao</option>
                <option value="closed">Đã đóng</option>
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* ASSIGNMENT LIST */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">Danh sách bài tập</h5>
        </div>

        <div className="card-body">

          {loading && (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
              <p className="text-muted mt-2">Đang tải dữ liệu...</p>
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-danger">
              {error}
              <button
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={loadAssignments}
              >
                Thử lại
              </button>
            </div>
          )}

          {!loading && !error && filteredAssignments.length === 0 && (
            <div className="text-center text-muted py-5">
              <h5>Chưa có bài tập</h5>
              <p className="mb-0">
                Không tìm thấy bài tập phù hợp.
              </p>
            </div>
          )}

          {!loading && !error && filteredAssignments.length > 0 && (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>STT</th>
                    <th>Tên bài tập</th>
                    <th>Khóa học</th>
                    <th>Giảng viên</th>
                    <th>Hạn nộp</th>
                    <th>Điểm tối đa</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                    <th>Điểm</th>
                  </tr>
                </thead>


<tbody>
  {filteredAssignments.map((item, index) => {
    const submission = getSubmissionForAssignment(item._id)

    return (
      <tr key={item._id}>
        <td>{index + 1}</td>

        <td>
          <strong>{item.title}</strong>
          <div className="small text-muted">
            {item.description}
          </div>
        </td>

        <td>{item.course?.title || 'Chưa xác định'}</td>

        <td>
          {item.teacher?.fullName || 'Chưa xác định'}
        </td>

        <td>{formatDate(item.dueDate)}</td>

        {/* Điểm tối đa */}
        <td>{item.maxScore ?? 10}</td>

        {/* Trạng thái */}
        <td>
          {user.role === 'student' ? (
            <span className={`badge ${
              !submission
                ? 'bg-secondary'
                : submission.status === 'graded'
                  ? 'bg-success'
                  : 'bg-warning text-dark'
            }`}>
              {!submission
                ? 'Chưa nộp'
                : submission.status === 'graded'
                  ? 'Đã chấm'
                  : 'Đã nộp - Chờ chấm'}
            </span>
          ) : (
            <span className={`badge ${
              item.status === 'published'
                ? 'bg-success'
                : item.status === 'closed'
                  ? 'bg-danger'
                  : 'bg-secondary'
            }`}>
              {statusLabels[item.status] || item.status}
            </span>
          )}
        </td>

        {/* Thao tác */}
        <td>
          {user.role === 'student' &&
            item.status === 'published' &&
            !submission && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSelectedAssignment(item)
                  setShowSubmitModal(true)
                }}
              >
                Nộp bài
              </button>
            )}

          {user.role === 'student' && submission?.status === 'graded' && (
            <span className="text-success small">
              Đã hoàn thành
            </span>
          )}

          {user.role === 'student' && submission?.status === 'submitted' && (
            <span className="text-warning small">
              Đang chờ chấm
            </span>
          )}

          {user.role === 'teacher' && (
            <button
              className="btn btn-info btn-sm text-white"
              onClick={() => loadSubmissions(item)}
            >
              Xem bài nộp
            </button>
          )}
        </td>

        {/* Điểm thực tế */}
        <td>
          {user.role === 'student'
            ? submission?.status === 'graded'
              ? `${submission.score}/${item.maxScore ?? 10}`
              : 'Chưa có điểm'
            : '—'}
        </td>
      </tr>
    )
  })}
</tbody>

              </table>
            </div>
          )}

        </div>
      </div>

{/* MODAL TẠO BÀI TẬP */}
{showCreateModal && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered">
      <div className="modal-content">

        <form onSubmit={handleCreateAssignment}>

          <div className="modal-header">
            <h5 className="modal-title fw-bold">
              Tạo bài tập mới
            </h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => setShowCreateModal(false)}
            />
          </div>

          <div className="modal-body">

            {formError && (
              <div className="alert alert-danger">
                {formError}
              </div>
            )}

            {/* Chọn khóa học */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Khóa học <span className="text-danger">*</span>
              </label>

              <select
                className="form-select"
                value={formData.courseId}
                onChange={e => setFormData({
                  ...formData,
                  courseId: e.target.value
                })}
                required
              >
                <option value="">-- Chọn khóa học --</option>

                {courses.map(course => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>

              {courses.length === 0 && (
                <small className="text-danger">
                  Không tìm thấy khóa học của bạn.
                </small>
              )}
            </div>

            {/* Tên bài tập */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Tên bài tập <span className="text-danger">*</span>
              </label>

              <input
                type="text"
                className="form-control"
                value={formData.title}
                onChange={e => setFormData({
                  ...formData,
                  title: e.target.value
                })}
                placeholder="Nhập tên bài tập"
                maxLength={150}
                required
              />
            </div>

            {/* Mô tả */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Mô tả yêu cầu <span className="text-danger">*</span>
              </label>

              <textarea
                className="form-control"
                rows="4"
                value={formData.description}
                onChange={e => setFormData({
                  ...formData,
                  description: e.target.value
                })}
                placeholder="Nhập nội dung và yêu cầu bài tập..."
                required
              />
            </div>

            <div className="row">

              {/* Hạn nộp */}
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Hạn nộp <span className="text-danger">*</span>
                </label>

                <input
                  type="datetime-local"
                  className="form-control"
                  value={formData.dueDate}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                    .toISOString().slice(0, 16)}
                  onChange={e => setFormData({
                    ...formData,
                    dueDate: e.target.value
                  })}
                  required
                />
              </div>

              {/* Điểm tối đa */}
              <div className="col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Điểm tối đa
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="0"
                  max="100"
                  value={formData.maxScore}
                  onChange={e => setFormData({
                    ...formData,
                    maxScore: Number(e.target.value)
                  })}
                  required
                />
              </div>

            </div>

            {/* Hình thức nộp */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Hình thức nộp bài
              </label>

              <div className="d-flex gap-4 flex-wrap">

                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="submitText"
                    checked={formData.submissionTypes.includes('text')}
                    onChange={e => {
                      const types = e.target.checked
                        ? [...formData.submissionTypes, 'text']
                        : formData.submissionTypes.filter(
                            type => type !== 'text'
                          )

                      setFormData({
                        ...formData,
                        submissionTypes: types
                      })
                    }}
                  />
                  <label className="form-check-label" htmlFor="submitText">
                    Văn bản
                  </label>
                </div>

                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="submitFile"
                    checked={formData.submissionTypes.includes('file')}
                    onChange={e => {
                      const types = e.target.checked
                        ? [...formData.submissionTypes, 'file']
                        : formData.submissionTypes.filter(
                            type => type !== 'file'
                          )

                      setFormData({
                        ...formData,
                        submissionTypes: types
                      })
                    }}
                  />
                  <label className="form-check-label" htmlFor="submitFile">
                    Tệp đính kèm
                  </label>
                </div>

              </div>
            </div>

            {/* Trạng thái */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Trạng thái
              </label>

              <select
                className="form-select"
                value={formData.status}
                onChange={e => setFormData({
                  ...formData,
                  status: e.target.value
                })}
              >
                <option value="draft">Lưu bản nháp</option>
                <option value="published">Đăng bài tập</option>
              </select>
            </div>

          </div>

          <div className="modal-footer">

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowCreateModal(false)}
              disabled={saving}
            >
              Hủy
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || courses.length === 0}
            >
              {saving ? 'Đang lưu...' : 'Lưu bài tập'}
            </button>

          </div>

        </form>

      </div>
    </div>
  </div>
)}


{/* MODAL NỘP BÀI */}
{showSubmitModal && selectedAssignment && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered">
      <div className="modal-content">

        <form onSubmit={handleSubmitAssignment}>

          <div className="modal-header">
            <h5 className="modal-title fw-bold">
              Nộp bài tập
            </h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => {
                setShowSubmitModal(false)
                setSelectedAssignment(null)
                setSubmissionContent('')
                setSubmissionFiles([])
                setSubmissionError('')
              }}
            />
          </div>

          <div className="modal-body">

            <div className="alert alert-light border">
              <h6 className="fw-bold">
                {selectedAssignment.title}
              </h6>

              <p className="mb-2">
                {selectedAssignment.description}
              </p>

              <small className="text-muted">
                Hạn nộp: {formatDate(selectedAssignment.dueDate)}
                {' | '}
                Điểm tối đa: {selectedAssignment.maxScore}
              </small>
            </div>

            {submissionError && (
              <div className="alert alert-danger">
                {submissionError}
              </div>
            )}

            {/* Nội dung bài làm */}
            {(!selectedAssignment.submissionTypes ||
              selectedAssignment.submissionTypes.includes('text')) && (
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Nội dung bài làm
                </label>

                <textarea
                  className="form-control"
                  rows="5"
                  value={submissionContent}
                  onChange={e => setSubmissionContent(e.target.value)}
                  placeholder="Nhập nội dung bài làm của bạn..."
                />
              </div>
            )}

            {/* Tệp đính kèm */}
            {(!selectedAssignment.submissionTypes ||
              selectedAssignment.submissionTypes.includes('file')) && (
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Tệp bài làm
                </label>

                <input
                  type="file"
                  className="form-control"
                  multiple
                  onChange={e => {
                    setSubmissionFiles(
                      Array.from(e.target.files || []).slice(0, 5)
                    )
                  }}
                />

                <small className="text-muted">
                  Có thể chọn tối đa 5 tệp, mỗi tệp tối đa 10 MB.
                </small>

                {submissionFiles.length > 0 && (
                  <ul className="mt-2">
                    {submissionFiles.map((file, index) => (
                      <li key={`${file.name}-${index}`}>
                        {file.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

          </div>

          <div className="modal-footer">

            <button
              type="button"
              className="btn btn-secondary"
              disabled={submitting}
              onClick={() => {
                setShowSubmitModal(false)
                setSelectedAssignment(null)
                setSubmissionContent('')
                setSubmissionFiles([])
                setSubmissionError('')
              }}
            >
              Hủy
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Đang nộp bài...' : 'Gửi bài'}
            </button>

          </div>

        </form>

      </div>
    </div>
  </div>
)}

{/* MODAL XEM DANH SÁCH BÀI NỘP */}
{showSubmissionsModal && selectedAssignment && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
      <div className="modal-content">

        <div className="modal-header">
          <h5 className="modal-title fw-bold">
            Danh sách bài nộp
          </h5>

          <button
            type="button"
            className="btn-close"
            onClick={() => {
              setShowSubmissionsModal(false)
              setSelectedAssignment(null)
              setSubmissions([])
            }}
          />
        </div>

        <div className="modal-body">

          <div className="alert alert-light border">
            <strong>{selectedAssignment.title}</strong>
            <div className="small text-muted mt-1">
              Khóa học: {selectedAssignment.course?.title || 'Chưa xác định'}
            </div>
          </div>

          {submissions.length === 0 ? (
            <div className="text-center py-5">
              <h6>Chưa có sinh viên nộp bài</h6>
              <p className="text-muted mb-0">
                Danh sách bài nộp hiện đang trống.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>STT</th>
                    <th>Sinh viên</th>
                    <th>Nội dung bài làm</th>
                    <th>Tệp đính kèm</th>
                    <th>Thời gian nộp</th>
                    <th>Trạng thái</th>
                    <th>Điểm</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>
                  {submissions.map((submission, index) => (
                    <tr key={submission._id}>
                      <td>{index + 1}</td>

                      <td>
                        {submission.student?.fullName || 'Chưa xác định'}
                      </td>

                      <td style={{ minWidth: '200px' }}>
                        {submission.content || 'Không có nội dung'}
                      </td>

                      <td>
                        {submission.files?.length > 0 ? (
                          submission.files.map((file, fileIndex) => (
                            <div key={fileIndex}>
                              <a
                                href={`http://localhost:5000${file.fileUrl}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {file.fileName}
                              </a>
                            </div>
                          ))
                        ) : (
                          'Không có tệp'
                        )}
                      </td>

                      <td>
                        {submission.submittedAt
                          ? new Date(submission.submittedAt).toLocaleString('vi-VN')
                          : 'Chưa xác định'}
                      </td>

                      <td>
                        <span className={`badge ${
                          submission.status === 'graded'
                            ? 'bg-success'
                            : 'bg-warning text-dark'
                        }`}>
                          {submission.status === 'graded'
                            ? 'Đã chấm'
                            : 'Chưa chấm'}
                        </span>
                      </td>

<td>
  {submission.score ?? 'Chưa có điểm'}
</td>

<td>
  <button
    className="btn btn-primary btn-sm"
    onClick={() => {
      setSelectedSubmission(submission)
      setGradeScore(
        submission.score !== null && submission.score !== undefined
          ? String(submission.score)
          : ''
      )
      setGradeFeedback(submission.feedback || '')
      setShowGradeModal(true)
    }}
  >
    {submission.status === 'graded' ? 'Sửa điểm' : 'Chấm điểm'}
  </button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>

        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={() => {
              setShowSubmissionsModal(false)
              setSelectedAssignment(null)
              setSubmissions([])
            }}
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  </div>
)}


{/* MODAL CHẤM ĐIỂM */}
{showGradeModal && selectedSubmission && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
  >
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content">

        <form onSubmit={handleGradeSubmission}>

          <div className="modal-header">
            <h5 className="modal-title fw-bold">
              Chấm điểm bài tập
            </h5>

            <button
              type="button"
              className="btn-close"
              onClick={() => setShowGradeModal(false)}
            />
          </div>

          <div className="modal-body">

            <div className="alert alert-light border">
              <strong>
                {selectedSubmission.student?.fullName || 'Sinh viên'}
              </strong>

              <div className="small text-muted mt-1">
                Bài tập: {selectedAssignment?.title}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Điểm số *
              </label>

              <input
                type="number"
                className="form-control"
                min="0"
                max={selectedAssignment?.maxScore || 10}
                step="0.1"
                value={gradeScore}
                onChange={e => setGradeScore(e.target.value)}
                placeholder="Nhập điểm"
                required
              />

              <small className="text-muted">
                Điểm tối đa: {selectedAssignment?.maxScore}
              </small>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Nhận xét của giảng viên
              </label>

              <textarea
                className="form-control"
                rows="4"
                value={gradeFeedback}
                onChange={e => setGradeFeedback(e.target.value)}
                placeholder="Nhập nhận xét về bài làm của sinh viên..."
              />
            </div>

          </div>

          <div className="modal-footer">

            <button
              type="button"
              className="btn btn-secondary"
              disabled={grading}
              onClick={() => setShowGradeModal(false)}
            >
              Hủy
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={grading}
            >
              {grading ? 'Đang lưu...' : 'Lưu điểm'}
            </button>

          </div>

        </form>

      </div>
    </div>
  </div>
)}

    </div>
  )
}

export default Assignments
