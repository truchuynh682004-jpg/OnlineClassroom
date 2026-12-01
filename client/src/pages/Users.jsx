
import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [showModal, setShowModal] = useState(false);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState("");
// Quản lý menu thao tác của từng người dùng
const [activeMenu, setActiveMenu] = useState(null);
// Quản lý xác nhận khóa / mở khóa
const [showStatusModal, setShowStatusModal] = useState(false);
const [selectedUser, setSelectedUser] = useState(null);
const [statusLoading, setStatusLoading] = useState(false);
// Quản lý xác nhận xóa tài khoản
const [showDeleteModal, setShowDeleteModal] = useState(false);
const [deletingUser, setDeletingUser] = useState(null);
const [deleteLoading, setDeleteLoading] = useState(false);

// Quản lý Modal chỉnh sửa
const [showEditModal, setShowEditModal] = useState(false);
const [editingUser, setEditingUser] = useState(null);
const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    role: "student"
});

const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "student"
});

    const token = localStorage.getItem("token");

const fetchUsers = useCallback(async () => {
    try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/users`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Không thể tải danh sách người dùng"
            );
        }

        setUsers(result.data || []);

    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
}, [token]);

useEffect(() => {
    fetchUsers();
}, [fetchUsers]);

    // Lọc người dùng theo tên, email và vai trò
    const filteredUsers = users.filter((user) => {
        const keyword = search.toLowerCase();

        const matchSearch =
            user.fullName?.toLowerCase().includes(keyword) ||
            user.email?.toLowerCase().includes(keyword);

        const matchRole =
            roleFilter === "all" || user.role === roleFilter;

        return matchSearch && matchRole;
    });

    // Hiển thị tên vai trò
    const getRoleName = (role) => {
        const roles = {
            admin: "Quản trị viên",
            teacher: "Giảng viên",
            student: "Học viên"
        };

        return roles[role] || role;
    };


// Xử lý thay đổi dữ liệu trong form
const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({
        ...prev,
        [name]: value
    }));
};

// Mở form thêm người dùng
const openCreateModal = () => {
    setForm({
        fullName: "",
        email: "",
        password: "",
        role: "student"
    });

    setMessage("");
    setError("");
    setShowModal(true);
};

// Gửi yêu cầu tạo tài khoản đến Backend
const handleCreateUser = async (e) => {
    e.preventDefault();

    try {
        setSaving(true);
        setError("");
        setMessage("");

        const response = await fetch(`${API_URL}/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(form)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Không thể tạo tài khoản");
        }

        setMessage("Tạo tài khoản thành công!");

        setForm({
            fullName: "",
            email: "",
            password: "",
            role: "student"
        });

        setShowModal(false);

        await fetchUsers();

    } catch (err) {
        setError(err.message);
    } finally {
        setSaving(false);
    }
};


// Mở Modal chỉnh sửa người dùng
const openEditModal = (user) => {
    setEditingUser(user);

    setEditForm({
        fullName: user.fullName || "",
        email: user.email || "",
        role: user.role || "student"
    });

    setActiveMenu(null);
    setError("");
    setMessage("");
    setShowEditModal(true);
};

// Xử lý thay đổi thông tin chỉnh sửa
const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm(prev => ({
        ...prev,
        [name]: value
    }));
};

// Gửi yêu cầu cập nhật người dùng
const handleUpdateUser = async (e) => {
    e.preventDefault();

    if (!editingUser) return;

    try {
        setSaving(true);
        setError("");

        const response = await fetch(
            `${API_URL}/users/${editingUser._id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(editForm)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Không thể cập nhật tài khoản"
            );
        }

        setShowEditModal(false);
        setEditingUser(null);
        setMessage("Cập nhật thông tin tài khoản thành công!");

        await fetchUsers();

    } catch (err) {
        setError(err.message);
    } finally {
        setSaving(false);
    }
};

// Mở hộp thoại xác nhận khóa / mở khóa
const openStatusModal = (user) => {
    setSelectedUser(user);
    setActiveMenu(null);
    setError("");
    setShowStatusModal(true);
};

// Gửi yêu cầu khóa / mở khóa tài khoản
const handleUpdateStatus = async () => {
    if (!selectedUser) return;

    const newStatus =
        selectedUser.status === "active" ? "locked" : "active";

    try {
        setStatusLoading(true);
        setError("");

        const response = await fetch(
            `${API_URL}/users/${selectedUser._id}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Không thể cập nhật trạng thái tài khoản"
            );
        }

        setShowStatusModal(false);
        setMessage(
            newStatus === "locked"
                ? "Đã khóa tài khoản thành công!"
                : "Đã mở khóa tài khoản thành công!"
        );

        setSelectedUser(null);

        await fetchUsers();

    } catch (err) {
        setError(err.message);
    } finally {
        setStatusLoading(false);
    }
};

// Mở hộp thoại xác nhận xóa
const openDeleteModal = (user) => {
    setDeletingUser(user);
    setActiveMenu(null);
    setError("");
    setShowDeleteModal(true);
};

// Gửi yêu cầu xóa tài khoản đến Backend

const handleDeleteUser = async () => {
    if (!deletingUser) return;

    try {
        setDeleteLoading(true);
        setError("");

        const response = await fetch(
            `${API_URL}/users/${deletingUser._id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            let errorMessage = result.message || "Không thể xóa tài khoản";

            // Thông báo chi tiết khi giảng viên còn dữ liệu liên quan
            if (result.relatedData && deletingUser.role === "teacher") {
                const { courses, assignments, gradedSubmissions } =
                    result.relatedData;

                errorMessage +=
                    ` Còn ${courses} khóa học, ` +
                    `${assignments} bài tập và ` +
                    `${gradedSubmissions} bài nộp đã chấm.`;
            }

            // Thông báo chi tiết khi học viên còn dữ liệu học tập
            if (result.relatedData && deletingUser.role === "student") {
                const { enrollments, submissions } = result.relatedData;

                errorMessage +=
                    ` Còn ${enrollments} lượt ghi danh và ` +
                    `${submissions} bài nộp.`;
            }

            throw new Error(errorMessage);
        }

        setShowDeleteModal(false);
        setMessage("Xóa tài khoản thành công!");
        setDeletingUser(null);

        await fetchUsers();

    } catch (err) {
        setError(err.message);
    } finally {
        setDeleteLoading(false);
    }
};



    return (
        <div className="container-fluid">
            {message && (
    <div className="alert alert-success alert-dismissible fade show">
        <i className="bi bi-check-circle me-2"></i>
        {message}

        <button
            type="button"
            className="btn-close"
            onClick={() => setMessage("")}
        ></button>
    </div>
)}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Quản lý người dùng</h3>
                    <p className="text-muted mb-0">
                        Quản lý tài khoản Admin, Giảng viên và Học viên
                    </p>
                </div>

                <button
    className="btn btn-primary"
    onClick={openCreateModal}
>
    <i className="bi bi-person-plus me-2"></i>
    Thêm người dùng
</button>
            </div>

            {/* Thống kê */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="text-muted">Tổng người dùng</div>
                        <h3 className="fw-bold mb-0">{users.length}</h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="text-muted">Giảng viên</div>
                        <h3 className="fw-bold mb-0">
                            {users.filter(user => user.role === "teacher").length}
                        </h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="text-muted">Học viên</div>
                        <h3 className="fw-bold mb-0">
                            {users.filter(user => user.role === "student").length}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Tìm kiếm và lọc */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-8">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Tìm kiếm theo tên hoặc email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-md-4">
                            <select
                                className="form-select"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <option value="all">Tất cả vai trò</option>
                                <option value="admin">Quản trị viên</option>
                                <option value="teacher">Giảng viên</option>
                                <option value="student">Học viên</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bảng người dùng */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <h5 className="fw-bold mb-3">Danh sách tài khoản</h5>

                    {loading && (
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2 text-muted">Đang tải dữ liệu...</p>
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger">{error}</div>
                    )}

                    {!loading && !error && (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>STT</th>
                                        <th>Họ và tên</th>
                                        <th>Email</th>
                                        <th>Vai trò</th>
                                        <th>Trạng thái</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredUsers.length > 0 ? (
                                        filteredUsers.map((user, index) => (
                                            <tr key={user._id}>
                                                <td>{index + 1}</td>
                                                <td className="fw-semibold">
                                                    {user.fullName}
                                                </td>
                                                <td>{user.email}</td>
                                                <td>
                                                    {getRoleName(user.role)}
                                                </td>
                                                <td>
    <div className="d-flex align-items-center gap-2">
        <span className={`badge ${
            user.status === "active"
                ? "bg-success"
                : "bg-danger"
        }`}>
            {user.status === "active"
                ? "Hoạt động"
                : "Đã khóa"}
        </span>

        {/* Menu 3 chấm */}
        <div className="position-relative">
            <button
                type="button"
                className="btn btn-light btn-sm border-0"
                title="Thao tác"
                onClick={() =>
                    setActiveMenu(
                        activeMenu === user._id ? null : user._id
                    )
                }
            >
                <i className="bi bi-three-dots-vertical"></i>
            </button>

            {activeMenu === user._id && (
                <div
                    className="dropdown-menu show"
                    style={{
                        position: "absolute",
                        right: 0,
                        top: "100%",
                        minWidth: "190px",
                        zIndex: 1050
                    }}
                >
                    <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => openEditModal(user)}
                    >
                        <i className="bi bi-pencil me-2"></i>
                        Chỉnh sửa thông tin
                    </button>

                    <button
    type="button"
    className="dropdown-item"
    onClick={() => openStatusModal(user)}
>
    <i className={`bi ${
        user.status === "active"
            ? "bi-lock"
            : "bi-unlock"
    } me-2`}></i>

    {user.status === "active"
        ? "Khóa tài khoản"
        : "Mở khóa tài khoản"}
</button>

<button
    type="button"
    className="dropdown-item text-danger"
    onClick={() => openDeleteModal(user)}
>
    <i className="bi bi-trash me-2"></i>
    Xóa tài khoản
</button>

                </div>
            )}
        </div>
    </div>
</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center text-muted py-4">
                                                Không tìm thấy người dùng
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-3">
                        <small className="text-muted">
                            Hiển thị {filteredUsers.length} / {users.length} tài khoản
                        </small>

                        <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={fetchUsers}
                        >
                            <i className="bi bi-arrow-clockwise me-1"></i>
                            Làm mới
                        </button>
                    </div>
                </div>
            </div>

{/* Modal thêm người dùng */}
{showModal && (
    <>
<div
    className="modal-backdrop fade show"
    onClick={() => {
        if (!saving) setShowModal(false);
    }}
></div>

        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow">

                    <div className="modal-header">
                        <h5 className="modal-title fw-bold">
                            <i className="bi bi-person-plus me-2 text-primary"></i>
                            Thêm người dùng mới
                        </h5>

                       <button
    type="button"
    className="btn-close"
    onClick={() => {
        if (!saving) setShowModal(false);
    }}
    disabled={saving}
></button>
                    </div>

                    <form onSubmit={handleCreateUser}>
                        <div className="modal-body">

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Họ và tên *
                                </label>

                                <input
                                    type="text"
                                    name="fullName"
                                    className="form-control"
                                    placeholder="Nhập họ và tên"
                                    value={form.fullName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Email *
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    placeholder="example@gmail.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Mật khẩu *
                                </label>

                                <input
                                    type="password"
                                    name="password"
                                    className="form-control"
                                    placeholder="Nhập mật khẩu tối thiểu 6 ký tự"
                                    value={form.password}
                                    onChange={handleChange}
                                    minLength={6}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Vai trò *
                                </label>

                                <select
                                    name="role"
                                    className="form-select"
                                    value={form.role}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="student">
                                        Học viên
                                    </option>

                                    <option value="teacher">
                                        Giảng viên
                                    </option>
                                </select>
                            </div>

                            {error && (
                                <div className="alert alert-danger mb-0">
                                    {error}
                                </div>
                            )}

                        </div>

                        <div className="modal-footer">
                            <button
    type="button"
    className="btn btn-light"
    disabled={saving}
    onClick={() => {
        setShowModal(false);
        setError("");
    }}
>
    Hủy
</button>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Đang tạo...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-check-circle me-2"></i>
                                        Tạo tài khoản
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    </>
)}

{/* Modal chỉnh sửa người dùng */}
{showEditModal && editingUser && (
    <>
        <div
            className="modal-backdrop fade show"
            onClick={() => {
                if (!saving) {
                    setShowEditModal(false);
                    setError("");
                }
            }}
        ></div>

        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
        >

        <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">

                <div className="modal-header">
                    <h5 className="modal-title fw-bold">
                        <i className="bi bi-pencil-square me-2 text-primary"></i>
                        Chỉnh sửa thông tin
                    </h5>

                    <button
                        type="button"
                        className="btn-close"
                        disabled={saving}
                        onClick={() => setShowEditModal(false)}
                    ></button>
                </div>

                <form onSubmit={handleUpdateUser}>
                    <div className="modal-body">

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Họ và tên *
                            </label>

                            <input
                                type="text"
                                name="fullName"
                                className="form-control"
                                value={editForm.fullName}
                                onChange={handleEditChange}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Email *
                            </label>

                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                value={editForm.email}
                                onChange={handleEditChange}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label fw-semibold">
                                Vai trò *
                            </label>

                            <select
                                name="role"
                                className="form-select"
                                value={editForm.role}
                                onChange={handleEditChange}
                                required
                                disabled={editingUser.role === "admin"}
                            >
                                <option value="student">Học viên</option>
                                <option value="teacher">Giảng viên</option>
                            </select>
                        </div>

                        {error && (
                            <div className="alert alert-danger mb-0">
                                {error}
                            </div>
                        )}

                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-light"
                            disabled={saving}
                            onClick={() => {
                                setShowEditModal(false);
                                setError("");
                            }}
                        >
                            Hủy
                        </button>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Đang lưu...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle me-2"></i>
                                    Lưu thay đổi
                                </>
                            )}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    </div>
    </>
)}

{/* Modal xác nhận khóa / mở khóa tài khoản */}
{showStatusModal && selectedUser && (
    <>
        <div
            className="modal-backdrop fade show"
            onClick={() => {
                if (!statusLoading) {
                    setShowStatusModal(false);
                    setSelectedUser(null);
                }
            }}
        ></div>

        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow">

                    <div className="modal-header">
                        <h5 className="modal-title fw-bold">
                            {selectedUser.status === "active"
                                ? "Xác nhận khóa tài khoản"
                                : "Xác nhận mở khóa tài khoản"}
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            disabled={statusLoading}
                            onClick={() => {
                                setShowStatusModal(false);
                                setSelectedUser(null);
                            }}
                        ></button>
                    </div>

                    <div className="modal-body">
                        <p className="mb-2">
                            Bạn có chắc chắn muốn{" "}
                            <strong>
                                {selectedUser.status === "active"
                                    ? "khóa"
                                    : "mở khóa"}
                            </strong>{" "}
                            tài khoản này không?
                        </p>

                        <div className="bg-light rounded p-3">
                            <div>
                                <strong>Họ tên:</strong>{" "}
                                {selectedUser.fullName}
                            </div>

                            <div>
                                <strong>Email:</strong>{" "}
                                {selectedUser.email}
                            </div>

                            <div>
                                <strong>Vai trò:</strong>{" "}
                                {getRoleName(selectedUser.role)}
                            </div>
                        </div>

                        {error && (
                            <div className="alert alert-danger mt-3 mb-0">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-light"
                            disabled={statusLoading}
                            onClick={() => {
                                setShowStatusModal(false);
                                setSelectedUser(null);
                                setError("");
                            }}
                        >
                            Hủy
                        </button>

                        <button
                            type="button"
                            className={`btn ${
                                selectedUser.status === "active"
                                    ? "btn-danger"
                                    : "btn-success"
                            }`}
                            disabled={statusLoading}
                            onClick={handleUpdateStatus}
                        >
                            {statusLoading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Đang xử lý...
                                </>
                            ) : (
                                selectedUser.status === "active"
                                    ? "Xác nhận khóa"
                                    : "Xác nhận mở khóa"
                            )}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    </>
)}

{/* Modal xác nhận xóa tài khoản */}
{showDeleteModal && deletingUser && (
    <>
        <div
            className="modal-backdrop fade show"
            onClick={() => {
                if (!deleteLoading) {
                    setShowDeleteModal(false);
                    setDeletingUser(null);
                    setError("");
                }
            }}
        ></div>

        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="deleteUserTitle"
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow">

                    <div className="modal-header">
                        <h5
                            className="modal-title fw-bold text-danger"
                            id="deleteUserTitle"
                        >
                            Xác nhận xóa tài khoản
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            disabled={deleteLoading}
                            onClick={() => {
                                setShowDeleteModal(false);
                                setDeletingUser(null);
                                setError("");
                            }}
                        ></button>
                    </div>

                    <div className="modal-body">
                        <div className="alert alert-warning">
                            Bạn có chắc chắn muốn xóa tài khoản này không?
                            Thao tác xóa có thể không khôi phục được.
                        </div>

                        <div className="bg-light rounded p-3">
                            <p className="mb-2">
                                <strong>Họ tên:</strong>{" "}
                                {deletingUser.fullName}
                            </p>

                            <p className="mb-2">
                                <strong>Email:</strong>{" "}
                                {deletingUser.email}
                            </p>

                            <p className="mb-0">
                                <strong>Vai trò:</strong>{" "}
                                {getRoleName(deletingUser.role)}
                            </p>
                        </div>

                        {error && (
                            <div className="alert alert-danger mt-3 mb-0">
                                {error}
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-light"
                            disabled={deleteLoading}
                            onClick={() => {
                                setShowDeleteModal(false);
                                setDeletingUser(null);
                                setError("");
                            }}
                        >
                            Hủy
                        </button>


<button
    type="button"
    className="btn btn-danger"
    disabled={
        deleteLoading ||
        deletingUser.role === "admin" ||
        Boolean(error)
    }
    onClick={handleDeleteUser}
>
    {deleteLoading ? (
        <>
            <span className="spinner-border spinner-border-sm me-2"></span>
            Đang xóa...
        </>
    ) : error ? (
        <>
            <i className="bi bi-x-circle me-2"></i>
            Không thể xóa
        </>
    ) : (
        <>
            <i className="bi bi-trash me-2"></i>
            Xác nhận xóa
        </>
    )}
</button>

                    </div>

                </div>
            </div>
        </div>
    </>
)}



        </div>
    );
}

export default Users;