
import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingCategory, setDeletingCategory] = useState(null);

    const [form, setForm] = useState({
        name: "",
        code: "",
        description: "",
        image: "",
        status: "active"
    });

    const token = localStorage.getItem("token");

    // Lấy danh sách danh mục
    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/categories`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Không thể tải danh mục");
            }

            setCategories(result.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Lọc danh mục
    const filteredCategories = categories.filter((category) => {
        const keyword = search.toLowerCase();

        const matchSearch =
            category.name?.toLowerCase().includes(keyword) ||
            category.code?.toLowerCase().includes(keyword);

        const matchStatus =
            statusFilter === "all" || category.status === statusFilter;

        return matchSearch && matchStatus;
    });

    // Làm mới form
    const resetForm = () => {
        setForm({
            name: "",
            code: "",
            description: "",
            image: "",
            status: "active"
        });
    };

    // Thay đổi dữ liệu form
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: name === "code" ? value.toUpperCase() : value
        }));
    };

    // Mở modal thêm danh mục
    const openCreateModal = () => {
        setEditingCategory(null);
        resetForm();
        setError("");
        setShowModal(true);
    };

    // Mở modal chỉnh sửa
    const openEditModal = (category) => {
        setEditingCategory(category);

        setForm({
            name: category.name || "",
            code: category.code || "",
            description: category.description || "",
            image: category.image || "",
            status: category.status || "active"
        });

        setError("");
        setShowModal(true);
    };

    // Thêm hoặc cập nhật danh mục
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const isEditing = Boolean(editingCategory);

            const url = isEditing
                ? `${API_URL}/categories/${editingCategory._id}`
                : `${API_URL}/categories`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...form,
                    name: form.name.trim(),
                    code: form.code.trim().toUpperCase()
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Không thể lưu danh mục");
            }

            setShowModal(false);
            resetForm();
            setEditingCategory(null);

            setMessage(
                isEditing
                    ? "Cập nhật danh mục thành công!"
                    : "Thêm danh mục thành công!"
            );

            await fetchCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Mở modal xác nhận xóa
    const openDeleteModal = (category) => {
        setDeletingCategory(category);
        setError("");
        setShowDeleteModal(true);
    };

    // Xóa danh mục
    const handleDelete = async () => {
        if (!deletingCategory) return;

        try {
            setDeleting(true);
            setError("");

            const response = await fetch(
                `${API_URL}/categories/${deletingCategory._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const result = await response.json();

            if (!response.ok) {
                let errorMessage = result.message || "Không thể xóa danh mục";

                if (result.relatedCourses?.length > 0) {
                    const courseNames = result.relatedCourses
                        .map((course) => course.title)
                        .join(", ");

                    errorMessage += `: ${courseNames}. Hãy chuyển các khóa học sang danh mục khác trước khi xóa.`;
                }

                throw new Error(errorMessage);
            }

            setShowDeleteModal(false);
            setDeletingCategory(null);
            setMessage("Xóa danh mục thành công!");

            await fetchCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="container-fluid">

            {/* Thông báo */}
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

            {/* Tiêu đề */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Quản lý danh mục</h3>
                    <p className="text-muted mb-0">
                        Quản lý các danh mục khóa học trong hệ thống
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={openCreateModal}
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Thêm danh mục
                </button>
            </div>

            {/* Thống kê */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="text-muted">Tổng danh mục</div>
                        <h3 className="fw-bold mb-0">{categories.length}</h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="text-muted">Đang hoạt động</div>
                        <h3 className="fw-bold text-success mb-0">
                            {categories.filter(c => c.status === "active").length}
                        </h3>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm p-3">
                        <div className="text-muted">Đã ẩn</div>
                        <h3 className="fw-bold text-secondary mb-0">
                            {categories.filter(c => c.status === "inactive").length}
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
                                placeholder="Tìm kiếm theo tên hoặc mã danh mục..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-md-4">
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">Tất cả trạng thái</option>
                                <option value="active">Đang hoạt động</option>
                                <option value="inactive">Đã ẩn</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bảng danh mục */}
            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <h5 className="fw-bold mb-3">Danh sách danh mục</h5>

                    {loading && (
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2 text-muted">Đang tải dữ liệu...</p>
                        </div>
                    )}

                    {error && !showModal && !showDeleteModal && (
                        <div className="alert alert-danger">{error}</div>
                    )}

                    {!loading && (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th>STT</th>
                                        <th>Tên danh mục</th>
                                        <th>Mã danh mục</th>
                                        <th>Mô tả</th>
                                        <th>Trạng thái</th>
                                        <th className="text-center">Thao tác</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredCategories.length > 0 ? (
                                        filteredCategories.map((category, index) => (
                                            <tr key={category._id}>
                                                <td>{index + 1}</td>

                                                <td className="fw-semibold">
                                                    {category.name}
                                                </td>

                                                <td>
                                                    <span className="badge bg-light text-dark border">
                                                        {category.code}
                                                    </span>
                                                </td>

                                                <td>{category.description || "—"}</td>

                                                <td>
                                                    <span className={`badge ${
                                                        category.status === "active"
                                                            ? "bg-success"
                                                            : "bg-secondary"
                                                    }`}>
                                                        {category.status === "active"
                                                            ? "Hoạt động"
                                                            : "Đã ẩn"}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    <button
                                                        className="btn btn-outline-primary btn-sm me-2"
                                                        onClick={() => openEditModal(category)}
                                                        title="Chỉnh sửa"
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() => openDeleteModal(category)}
                                                        title="Xóa"
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="text-center text-muted py-4">
                                                Không tìm thấy danh mục
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-3">
                        <small className="text-muted">
                            Hiển thị {filteredCategories.length} / {categories.length} danh mục
                        </small>

                        <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={fetchCategories}
                        >
                            <i className="bi bi-arrow-clockwise me-1"></i>
                            Làm mới
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal thêm / chỉnh sửa */}
            {showModal && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        onClick={() => !saving && setShowModal(false)}
                    ></div>

                    <div className="modal fade show d-block" tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content border-0 shadow">

                                <div className="modal-header">
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-folder-plus me-2 text-primary"></i>
                                        {editingCategory ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        disabled={saving}
                                        onClick={() => setShowModal(false)}
                                    ></button>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body">

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Tên danh mục *
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                className="form-control"
                                                placeholder="Ví dụ: Lập trình"
                                                value={form.name}
                                                onChange={handleChange}
                                                maxLength={100}
                                                required
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Mã danh mục *
                                            </label>
                                            <input
                                                type="text"
                                                name="code"
                                                className="form-control"
                                                placeholder="Ví dụ: PROGRAMMING"
                                                value={form.code}
                                                onChange={handleChange}
                                                maxLength={20}
                                                required
                                            />
                                            <small className="text-muted">
                                                Mã danh mục sẽ tự động chuyển thành chữ in hoa.
                                            </small>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Mô tả
                                            </label>
                                            <textarea
                                                name="description"
                                                className="form-control"
                                                rows="3"
                                                placeholder="Nhập mô tả danh mục..."
                                                value={form.description}
                                                onChange={handleChange}
                                            ></textarea>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Đường dẫn hình ảnh
                                            </label>
                                            <input
                                                type="text"
                                                name="image"
                                                className="form-control"
                                                placeholder="https://..."
                                                value={form.image}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Trạng thái
                                            </label>
                                            <select
                                                name="status"
                                                className="form-select"
                                                value={form.status}
                                                onChange={handleChange}
                                            >
                                                <option value="active">Hoạt động</option>
                                                <option value="inactive">Ẩn</option>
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
                                                    Đang lưu...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-check-circle me-2"></i>
                                                    Lưu danh mục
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

            {/* Modal xác nhận xóa */}
            {showDeleteModal && deletingCategory && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        onClick={() => {
                            if (!deleting) {
                                setShowDeleteModal(false);
                                setError("");
                            }
                        }}
                    ></div>

                    <div className="modal fade show d-block" tabIndex="-1">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content border-0 shadow">

                                <div className="modal-header">
                                    <h5 className="modal-title fw-bold text-danger">
                                        Xác nhận xóa danh mục
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        disabled={deleting}
                                        onClick={() => {
                                            setShowDeleteModal(false);
                                            setError("");
                                        }}
                                    ></button>
                                </div>

                                <div className="modal-body">
                                    <div className="alert alert-warning">
                                        Bạn có chắc chắn muốn xóa danh mục này không?
                                    </div>

                                    <div className="bg-light rounded p-3">
                                        <p className="mb-2">
                                            <strong>Tên:</strong> {deletingCategory.name}
                                        </p>
                                        <p className="mb-0">
                                            <strong>Mã:</strong> {deletingCategory.code}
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
                                        disabled={deleting}
                                        onClick={() => {
                                            setShowDeleteModal(false);
                                            setError("");
                                        }}
                                    >
                                        Hủy
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        disabled={deleting || Boolean(error)}
                                        onClick={handleDelete}
                                    >
                                        {deleting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Đang xóa...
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

export default Categories;
