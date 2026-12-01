
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'http://localhost:5000/api'

function Courses() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}')
    } catch {
      return {}
    }
  })

const role = String(user.role || '').toLowerCase().trim()

const isAdmin = role === 'admin'
const isTeacher = role === 'teacher'
const isStudent = role === 'student'
const canManageStatus = isAdmin || isTeacher

  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
const [showViewModal, setShowViewModal] = useState(false)
const [deletingId, setDeletingId] = useState(null)

// Danh sách khóa học sinh viên đã ghi danh
const [enrollments, setEnrollments] = useState([])

// Theo dõi khóa học đang xử lý ghi danh
const [enrollingId, setEnrollingId] = useState(null)

// Quản lý tài liệu của khóa học
const [showMaterialsModal, setShowMaterialsModal] = useState(false)
const [materialCourse, setMaterialCourse] = useState(null)
const [materialTitle, setMaterialTitle] = useState('')
const [materialType, setMaterialType] = useState('pdf')
const [materialDescription, setMaterialDescription] = useState('')
const [materialUrl, setMaterialUrl] = useState('')
const [materialFile, setMaterialFile] = useState(null)
const [uploadingMaterial, setUploadingMaterial] = useState(false)
const [materialError, setMaterialError] = useState('')
const [materialMessage, setMaterialMessage] = useState('')

const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    level: 'beginner',
    maxStudents: 60,
    thumbnail: '',
    status: 'draft',
    teacherId: ''
})

  // Lấy danh sách khóa học
  const fetchCourses = async () => {
    try {
      setLoading(true)

      const response = await fetch(`${API_URL}/courses`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Không thể tải khóa học')
      }

      setCourses(result.data || [])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  // Lấy danh sách khóa học đã ghi danh
const fetchEnrollments = async () => {
    try {
        const response = await fetch(`${API_URL}/enrollments`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const result = await response.json()

        if (!response.ok) {
            throw new Error(
                result.message || 'Không thể tải danh sách ghi danh'
            )
        }

        setEnrollments(result.data || [])

    } catch (err) {
        setError(err.message)
    }
}

// Sinh viên ghi danh khóa học
const handleEnrollCourse = async (courseId) => {
    const confirmed = window.confirm(
        'Bạn có chắc chắn muốn ghi danh khóa học này không?'
    )

    if (!confirmed) return

    try {
        setEnrollingId(courseId)
        setError('')
        setMessage('')

        const response = await fetch(`${API_URL}/enrollments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                courseId
            })
        })

        const result = await response.json()

        if (!response.ok) {
            throw new Error(
                result.message || 'Không thể ghi danh khóa học'
            )
        }

        setMessage('Ghi danh khóa học thành công!')

        // Cập nhật danh sách ghi danh
        await fetchEnrollments()

    } catch (err) {
        setError(err.message)
    } finally {
        setEnrollingId(null)
    }
}

  // Lấy danh sách danh mục dành cho Admin và Teacher
const fetchCategories = async () => {
    if (!isTeacher && !isAdmin) return;

    try {
        const response = await fetch(`${API_URL}/categories`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || 'Không thể tải danh mục'
            );
        }

        setCategories(result.data || []);

    } catch (err) {
        setError(err.message);
    }
};

// Lấy danh sách giảng viên dành cho Admin
const fetchTeachers = async () => {
    if (!isAdmin) return;

    try {
        const response = await fetch(`${API_URL}/users`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || 'Không thể tải danh sách giảng viên'
            );
        }

        // Chỉ lấy tài khoản có vai trò Teacher
        const teacherList = (result.data || []).filter(
            (item) => item.role === 'teacher'
        );

        setTeachers(teacherList);

    } catch (err) {
        setError(err.message);
    }
};
useEffect(() => {
    fetchCourses()
    fetchCategories()
    fetchTeachers()

    if (isStudent) {
        fetchEnrollments()
    }
}, [])

  // Thay đổi dữ liệu form
  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // Tạo khóa học
const handleCreateCourse = async (e) => {
    e.preventDefault()

    setSaving(true)
    setMessage('')
    setError('')

    try {
        const isEditing = Boolean(editingId)

        const response = await fetch(
            isEditing
                ? `${API_URL}/courses/${editingId}`
                : `${API_URL}/courses`,
            {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...form,
                    maxStudents: Number(form.maxStudents),
                    category: form.category || null
                })
            }
        )

        const result = await response.json()

        if (!response.ok) {
            throw new Error(
                result.message ||
                (isEditing
                    ? 'Không thể cập nhật khóa học'
                    : 'Không thể tạo khóa học')
            )
        }

        setMessage(
            isEditing
                ? 'Cập nhật khóa học thành công!'
                : 'Thêm khóa học thành công!'
        )

        setForm({
            title: '',
            description: '',
            category: '',
            level: 'beginner',
            maxStudents: 60,
            thumbnail: '',
            status: 'draft',
            teacherId: ''
        })

        setEditingId(null)
        setShowModal(false)

        await fetchCourses()

    } catch (err) {
        setError(err.message)
    } finally {
        setSaving(false)
    }
}

// Xóa khóa học
const handleDeleteCourse = async (courseId) => {
    const confirmed = window.confirm(
        'Bạn có chắc chắn muốn xóa khóa học này không? Thao tác này không thể hoàn tác.'
    )

    if (!confirmed) return

    setDeletingId(courseId)
    setError('')
    setMessage('')

    try {
        const response = await fetch(
            `${API_URL}/courses/${courseId}`,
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
                result.message || 'Không thể xóa khóa học'
            )
        }

        setMessage('Xóa khóa học thành công!')

        await fetchCourses()

    } catch (err) {
        setError(err.message)
    } finally {
        setDeletingId(null)
    }
}

// Mở form chỉnh sửa khóa học
const handleEditCourse = (course) => {
    setForm({
        title: course.title || '',
        description: course.description || '',
        category: course.category?._id || '',
        level: course.level || 'beginner',
        maxStudents: course.maxStudents ?? 60,
        thumbnail: course.thumbnail || '',
        status: course.status || 'draft',
        teacherId: course.teacher?._id || ''
    })

    setEditingId(course._id)
    setError('')
    setMessage('')
    setShowModal(true)
}
// Xem chi tiết khóa học
const handleViewCourse = (course) => {
    setSelectedCourse(course)
    setShowViewModal(true)
}

// Mở khu vực quản lý tài liệu của khóa học
const handleOpenMaterials = (course) => {
    setMaterialCourse(course)
    setMaterialTitle('')
    setMaterialType('pdf')
    setMaterialDescription('')
    setMaterialUrl('')
    setMaterialFile(null)
    setMaterialError('')
    setMaterialMessage('')
    setShowMaterialsModal(true)
}

// Tải tài liệu lên máy chủ và gắn vào khóa học
const handleUploadMaterial = async (e) => {
    e.preventDefault()

    if (!materialCourse) return

    if (!materialFile && !materialUrl.trim()) {
        setMaterialError('Vui lòng chọn file hoặc nhập đường dẫn tài liệu.')
        return
    }

    try {
        setUploadingMaterial(true)
        setMaterialError('')
        setMaterialMessage('')

        const formData = new FormData()
        formData.append('title', materialTitle)
        formData.append('type', materialType)
        formData.append('description', materialDescription)
        if (materialUrl.trim()) formData.append('url', materialUrl.trim())
        if (materialFile) formData.append('file', materialFile)

        const response = await fetch(
            `${API_URL}/courses/${materialCourse._id}/materials`,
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
            throw new Error(result.message || 'Không thể tải tài liệu lên')
        }

        setMaterialCourse((previous) => ({
            ...previous,
            materials: [...(previous.materials || []), result.data]
        }))
        setMaterialMessage('Tải tài liệu lên thành công!')
        setMaterialTitle('')
        setMaterialDescription('')
        setMaterialUrl('')
        setMaterialFile(null)
        const fileInput = document.getElementById('course-material-file')
        if (fileInput) fileInput.value = ''
        await fetchCourses()
    } catch (err) {
        setMaterialError(err.message)
    } finally {
        setUploadingMaterial(false)
    }
}

// Tạo URL truy cập file đã lưu trong thư mục uploads
const getMaterialUrl = (url) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `${API_URL.replace('/api', '')}${url.startsWith('/') ? url : `/${url}`}`
}

const handleUpdateStatus = async (courseId, newStatus) => {
  const statusNames = {
    draft: 'Chưa mở lớp',
    published: 'Đang mở lớp',
    archived: 'Đã kết thúc'
  }


    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn chuyển khóa học sang trạng thái "${statusNames[newStatus]}" không?`
    )

    if (!confirmed) {
      return
    }

    setUpdatingId(courseId)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/courses/${courseId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Không thể cập nhật trạng thái khóa học'
        )
      }

      setMessage('Cập nhật trạng thái khóa học thành công!')

      // Tải lại danh sách từ Backend
      await fetchCourses()

    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const getStatusBadge = (status) => {
const statusConfig = {
  published: {
    text: 'Đang mở lớp',
    className: 'bg-success'
  },
  draft: {
    text: 'Chưa mở lớp',
    className: 'bg-warning text-dark'
  },
  archived: {
    text: 'Đã kết thúc',
    className: 'bg-secondary'
  }
}

    const config = statusConfig[status] || {
      text: status,
      className: 'bg-secondary'
    }

    return (
      <span className={`badge ${config.className}`}>
        {config.text}
      </span>
    )
  }

  return (
    <div className="dashboard-content">

      {/* Tiêu đề và nút thêm khóa học */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3>Quản lý khóa học</h3>

          <p className="text-muted">
            {isAdmin
              ? 'Quản lý tất cả khóa học trong hệ thống'
              : isTeacher
              ? 'Danh sách các khóa học của giảng viên'
              : 'Danh sách khóa học đã được xuất bản'}
          </p>
        </div>

       {(isTeacher || isAdmin) && (
    <button
        className="btn btn-primary"
        onClick={() => {
            setMessage('')
            setError('')
            setEditingId(null)
            setForm({
                title: '',
                description: '',
                category: '',
                level: 'beginner',
                maxStudents: 60,
                thumbnail: '',
                status: 'draft',
                teacherId: ''
            })
            setShowModal(true)
        }}
    >
        + Thêm khóa học
    </button>
)}
      </div>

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

      {/* Danh sách khóa học */}
      {loading ? (
        <p>Đang tải danh sách khóa học...</p>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="table-responsive">

              <table className="table table-hover align-middle">

                <thead>
  <tr>
    <th>STT</th>
    <th>Tên khóa học</th>
    <th>Giảng viên</th>
    <th>Cấp độ</th>
    <th>Trạng thái</th>
    <th>Thao tác</th>
  </tr>
</thead>

                <tbody>
                  {courses.length > 0 ? (
                    courses.map((course, index) => (
                      <tr key={course._id}>

                        <td>{index + 1}</td>

                        <td>
                          {course.title}
                        </td>

                        <td>
                          {course.teacher?.fullName ||
                            course.teacher?.name ||
                            'Chưa xác định'}
                        </td>

                        <td>
                          {course.level === 'beginner'
                            ? 'Cơ bản'
                            : course.level === 'intermediate'
                            ? 'Trung cấp'
                            : 'Nâng cao'}
                        </td>

<td>
  {getStatusBadge(course.status)}
</td>

<td>
  <div className="d-flex flex-column gap-2">

    {canManageStatus && (
      <select
        className="form-select form-select-sm"
        style={{ minWidth: '150px', cursor: 'pointer' }}
        value={course.status}
        disabled={updatingId === course._id}
        onChange={(e) =>
          handleUpdateStatus(course._id, e.target.value)
        }
      >
        <option value="draft">Chưa mở lớp</option>
        <option value="published">Đang mở lớp</option>
        <option value="archived">Đã kết thúc</option>
      </select>
    )}

    {updatingId === course._id && (
      <small className="text-muted">Đang cập nhật...</small>
    )}

    {(isAdmin || isTeacher) && (
      <div className="d-flex gap-2">
        <button
    type="button"
    className="btn btn-sm btn-info text-white"
    onClick={() => handleViewCourse(course)}
>
    Xem
</button>
<button
    type="button"
    className="btn btn-sm btn-success"
    onClick={() =>
        navigate(`/courses/${course._id}/lessons`)
    }
>
    Quản lý bài học
</button>
{isTeacher && (
  <button
      type="button"
      className="btn btn-sm btn-outline-primary"
      onClick={() => handleOpenMaterials(course)}
  >
      Quản lý tài liệu
  </button>
)}

        <button
          type="button"
          className="btn btn-sm btn-warning"
          onClick={() => handleEditCourse(course)}
        >
          Sửa
        </button>

<button
    type="button"
    className="btn btn-sm btn-danger"
    disabled={deletingId === course._id}
    onClick={() => handleDeleteCourse(course._id)}
>
    {deletingId === course._id ? 'Đang xóa...' : 'Xóa'}
</button>
      </div>
    )}
{isStudent && course.status === 'published' && (() => {
  const enrollment = enrollments.find(
    item =>
      (item.course?._id || item.course) === course._id &&
      ['active', 'completed'].includes(item.status)
  )

  return enrollment ? (
    <button
      className="btn btn-primary"
      onClick={() => navigate(`/courses/${course._id}/learn`)}
    >
      Vào học
    </button>
  ) : (
    <button
      className="btn btn-success"
      disabled={enrollingId === course._id}
      onClick={() => handleEnrollCourse(course._id)}
    >
      {enrollingId === course._id ? 'Đang ghi danh...' : 'Ghi danh'}
    </button>
  )
})()}
  </div>
</td>

                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={canManageStatus ? 6 : 5}
                        className="text-center py-4"
                      >
                        {isStudent
                          ? 'Hiện chưa có khóa học nào được xuất bản'
                          : 'Chưa có khóa học nào'}
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>

            </div>
          </div>
        </div>
      )}

      {/* Form thêm khóa học dành cho Teacher */}
      {showModal && (isTeacher || isAdmin) && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">

              <form onSubmit={handleCreateCourse}>

                <div className="modal-header">
                  <h5 className="modal-title">
    {editingId ? 'Cập nhật khóa học' : 'Thêm khóa học mới'}
</h5>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                    disabled={saving}
                  />
                </div>

                <div className="modal-body">

                  <div className="mb-3">
                    <label className="form-label course-field-label">
                      Tên khóa học *
                    </label>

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
                    <label className="form-label course-field-label">
                      Mô tả khóa học *
                    </label>

                    <textarea
                      name="description"
                      className="form-control"
                      rows="4"
                      value={form.description}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label course-field-label">
                      Danh mục
                    </label>

                    <select
                      name="category"
                      className="form-select"
                      value={form.category}
                      onChange={handleChange}
                    >
                      <option value="">
                        -- Không chọn danh mục --
                      </option>

                      {categories.map((category) => (
                        <option
                          key={category._id}
                          value={category._id}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
{/* Chọn giảng viên phụ trách - Chỉ Admin */}
{isAdmin && (
    <div className="mb-3">
        <label className="form-label course-field-label">
            Giảng viên phụ trách *
        </label>

        <select
            name="teacherId"
            className="form-select"
            value={form.teacherId}
            onChange={handleChange}
            required
        >
            <option value="">
                -- Chọn giảng viên --
            </option>

            {teachers.map((teacher) => (
                <option
                    key={teacher._id}
                    value={teacher._id}
                >
                    {teacher.fullName} ({teacher.email})
                </option>
            ))}
        </select>

        {teachers.length === 0 && (
            <small className="text-danger">
                Chưa có tài khoản giảng viên trong hệ thống.
            </small>
        )}
    </div>
)}

                  {/* Trạng thái lớp học */}
                  <div className="mb-3">
                    <label className="form-label course-field-label">
                      Trạng thái lớp học
                    </label>

                    <select
                      name="status"
                      className="form-select"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="draft">
                        Chưa mở lớp
                      </option>

                      <option value="published">
                        Đang mở lớp
                      </option>
                    </select>

                    <small className="text-muted">
                      Sinh viên chỉ có thể xem lớp học khi trạng thái là Đang mở lớp.
                    </small>
                  </div>
                  <div className="row">

                    <div className="col-md-6 mb-3">
                      <label className="form-label course-field-label">
                        Cấp độ
                      </label>

                      <select
                        name="level"
                        className="form-select"
                        value={form.level}
                        onChange={handleChange}
                      >
                        <option value="beginner">
                          Cơ bản
                        </option>

                        <option value="intermediate">
                          Trung cấp
                        </option>

                        <option value="advanced">
                          Nâng cao
                        </option>
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label course-field-label">
                        Số sinh viên tối đa
                      </label>

                      <input
                        type="number"
                        name="maxStudents"
                        className="form-control"
                        min="0"
                        value={form.maxStudents}
                        onChange={handleChange}
                      />
                    </div>

                  </div>

                  <div className="mb-3">
                    <label className="form-label course-field-label">
                      Đường dẫn ảnh đại diện
                    </label>

                    <input
                      type="text"
                      name="thumbnail"
                      className="form-control"
                      value={form.thumbnail}
                      onChange={handleChange}
                      placeholder="https://..."
                    />
                  </div>



                </div>

                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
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
  ? 'Cập nhật khóa học'
  : 'Tạo khóa học'}
                  </button>

                </div>

              </form>

            </div>
          </div>
        </div>
      )}

{/* Modal xem chi tiết khóa học */}
{showViewModal && selectedCourse && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(3px)'
    }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <div
        className="modal-content border-0 shadow-lg"
        style={{
          borderRadius: '18px',
          overflow: 'hidden'
        }}
      >

        {/* Header */}
        <div
          className="modal-header border-0 px-4 py-4"
          style={{
            background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
            color: 'white'
          }}
        >
          <div>
<h4
  className="modal-title fw-bold mb-1"
  style={{
    color: '#ffffff',
    fontSize: '26px',
    letterSpacing: '0.3px'
  }}
>
  Chi tiết khóa học
</h4>
            <small style={{ opacity: 0.85 }}>
              Thông tin chi tiết lớp học trực tuyến
            </small>
          </div>

<button
  type="button"
  className="btn-close btn-close-white"
  style={{
    opacity: 1,
    filter: 'brightness(0) invert(1)'
  }}
  onClick={() => setShowViewModal(false)}
/>
        </div>

        <div className="modal-body p-4">

          {/* Tên và mô tả khóa học */}
          <div
            className="p-4 mb-4"
            style={{
              background: '#eff6ff',
              borderRadius: '14px',
              borderLeft: '5px solid #2563eb'
            }}
          >
            <small className="text-primary fw-bold">
              THÔNG TIN KHÓA HỌC
            </small>

            <h3 className="fw-bold mt-2 mb-2 text-dark">
              {selectedCourse.title}
            </h3>

            <p className="text-secondary mb-0">
              {selectedCourse.description || 'Chưa có mô tả khóa học'}
            </p>
          </div>

          {/* Thông tin tổng quan */}
          <h6 className="fw-bold text-dark mb-3">
            Thông tin tổng quan
          </h6>

          <div className="row g-3 mb-4">

            {/* Giảng viên */}
            <div className="col-md-6">
              <div
                className="h-100 p-3"
                style={{
                  background: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}
              >
                <small className="text-muted">Giảng viên</small>
                <div className="fw-semibold mt-2">
                  {selectedCourse.teacher?.fullName || 'Chưa có thông tin'}
                </div>
              </div>
            </div>

            {/* Danh mục */}
            <div className="col-md-6">
              <div
                className="h-100 p-3"
                style={{
                  background: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}
              >
                <small className="text-muted">Danh mục</small>
                <div className="fw-semibold mt-2">
                  {selectedCourse.category?.name || 'Chưa phân loại'}
                </div>
              </div>
            </div>

            {/* Cấp độ */}
            <div className="col-md-6">
              <div
                className="h-100 p-3"
                style={{
                  background: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}
              >
                <small className="text-muted">Cấp độ khóa học</small>
                <div className="fw-semibold mt-2">
                  {selectedCourse.level === 'beginner'
                    ? 'Cơ bản'
                    : selectedCourse.level === 'intermediate'
                    ? 'Trung cấp'
                    : 'Nâng cao'}
                </div>
              </div>
            </div>

            {/* Số sinh viên */}
            <div className="col-md-6">
              <div
                className="h-100 p-3"
                style={{
                  background: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0'
                }}
              >
                <small className="text-muted">Số sinh viên tối đa</small>
                <div className="fw-semibold mt-2">
                  {selectedCourse.maxStudents ?? 0} sinh viên
                </div>
              </div>
            </div>

          </div>

          {/* Trạng thái */}
          <div
            className="p-3 mb-4"
            style={{
              background: '#f8fafc',
              borderRadius: '12px',
              border: '1px solid #e2e8f0'
            }}
          >
            <div className="text-muted small mb-2">
              Trạng thái lớp học
            </div>

            {getStatusBadge(selectedCourse.status)}
          </div>

          {/* Ảnh đại diện */}
          <h6 className="fw-bold text-dark mb-3">
            Ảnh đại diện khóa học
          </h6>

          {selectedCourse.thumbnail ? (
            <div className="text-center">
              <img
                src={selectedCourse.thumbnail}
                alt="Ảnh khóa học"
                className="img-fluid shadow-sm"
                style={{
                  maxWidth: '100%',
                  maxHeight: '250px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
              />
            </div>
          ) : (
            <div
              className="text-center p-4"
              style={{
                background: '#f1f5f9',
                borderRadius: '12px',
                color: '#64748b'
              }}
            >
              Chưa có ảnh đại diện
            </div>
          )}

        </div>

        {/* Footer */}
        <div
          className="modal-footer border-0 px-4 py-3"
          style={{ background: '#f8fafc' }}
        >
          <button
            type="button"
            className="btn btn-secondary px-4"
            style={{ borderRadius: '8px' }}
            onClick={() => setShowViewModal(false)}
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  </div>
)}

{/* Modal quản lý tài liệu khóa học */}
{showMaterialsModal && materialCourse && (
  <div
    className="modal d-block"
    tabIndex="-1"
    style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)' }}
  >
    <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <div className="modal-content border-0 shadow">
        <div className="modal-header bg-primary text-white">
          <div>
            <h5 className="modal-title mb-1">Quản lý tài liệu</h5>
            <small>{materialCourse.title}</small>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white"
            onClick={() => setShowMaterialsModal(false)}
          />
        </div>

        <div className="modal-body">
          {materialMessage && (
            <div className="alert alert-success">{materialMessage}</div>
          )}
          {materialError && (
            <div className="alert alert-danger">{materialError}</div>
          )}

          <h6 className="fw-bold mb-3">Thêm tài liệu mới</h6>
          <form onSubmit={handleUploadMaterial}>
            <div className="mb-3">
              <label className="form-label">Tên tài liệu *</label>
              <input
                type="text"
                className="form-control"
                value={materialTitle}
                onChange={(e) => setMaterialTitle(e.target.value)}
                required
                maxLength={150}
                placeholder="Ví dụ: Giáo trình nhập môn"
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Loại tài liệu</label>
                <select
                  className="form-select"
                  value={materialType}
                  onChange={(e) => setMaterialType(e.target.value)}
                >
                  <option value="pdf">PDF</option>
                  <option value="reading">Bài đọc</option>
                  <option value="video">Video (đường dẫn)</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Chọn file từ máy tính</label>
                <input
                  id="course-material-file"
                  type="file"
                  className="form-control"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.png,.jpg,.jpeg"
                  onChange={(e) => setMaterialFile(e.target.files?.[0] || null)}
                />
                <small className="text-muted">Dung lượng tối đa 20 MB. Hỗ trợ PDF, Word, Excel, PowerPoint, ZIP, TXT và ảnh.</small>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Hoặc nhập đường dẫn tài liệu/video</label>
              <input
                type="url"
                className="form-control"
                value={materialUrl}
                onChange={(e) => setMaterialUrl(e.target.value)}
                placeholder="https://..."
              />
              <small className="text-muted">Có thể tải file hoặc dùng đường dẫn; không bắt buộc nhập cả hai.</small>
            </div>

            <div className="mb-3">
              <label className="form-label">Mô tả</label>
              <textarea
                className="form-control"
                rows="2"
                value={materialDescription}
                onChange={(e) => setMaterialDescription(e.target.value)}
                placeholder="Mô tả ngắn về tài liệu"
              />
            </div>

            <div className="d-flex justify-content-end">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={uploadingMaterial || !materialTitle.trim()}
              >
                {uploadingMaterial ? 'Đang tải lên...' : 'Tải tài liệu lên'}
              </button>
            </div>
          </form>

          <hr className="my-4" />
          <h6 className="fw-bold mb-3">
            Danh sách tài liệu ({materialCourse.materials?.length || 0})
          </h6>
          {materialCourse.materials?.length ? (
            <div className="list-group">
              {materialCourse.materials.map((material, index) => (
                <div
                  key={material._id || `${material.title}-${index}`}
                  className="list-group-item d-flex justify-content-between align-items-start gap-3"
                >
                  <div>
                    <div className="fw-semibold">{material.title}</div>
                    <small className="text-muted">
                      {material.type === 'pdf' ? 'PDF' :
                       material.type === 'video' ? 'Video' :
                       material.type === 'reading' ? 'Bài đọc' : 'Khác'}
                      {material.description ? ` • ${material.description}` : ''}
                    </small>
                  </div>
                  <a
                    className="btn btn-sm btn-outline-primary flex-shrink-0"
                    href={getMaterialUrl(material.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Mở tài liệu
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted mb-0">Khóa học chưa có tài liệu nào.</p>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowMaterialsModal(false)}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
)}

      
    </div>
  )
}

export default Courses
