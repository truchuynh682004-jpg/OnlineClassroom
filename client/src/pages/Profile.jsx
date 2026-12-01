
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";

function Profile({ onUpdateUser }) {
    const { user, token } = useAuth();

    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [avatarLoading, setAvatarLoading] = useState(false);
    const [passwordLoading, setPasswordLoading] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const roleNames = {
        admin: "Quản trị viên",
        teacher: "Giảng viên",
        student: "Sinh viên"
    };

    const displayName =
        user?.fullName || user?.name || user?.email || "Người dùng";

    const initials = displayName
        .split(" ")
        .map(part => part[0])
        .join("")
        .slice(-2)
        .toUpperCase();

    const avatarUrl = user?.avatar
        ? user.avatar.startsWith("http")
            ? user.avatar
            : `${SERVER_URL}${user.avatar}`
        : null;

    // Chọn ảnh đại diện
    const handleFileChange = (e) => {
        const file = e.target.files[0];

        setError("");
        setMessage("");

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Dung lượng ảnh không được vượt quá 5 MB");
            e.target.value = "";
            return;
        }

        setSelectedFile(file);
        setPreview(URL.createObjectURL(file));
    };

    // Cập nhật ảnh đại diện
    const handleUploadAvatar = async () => {
        if (!selectedFile) {
            setError("Vui lòng chọn ảnh đại diện");
            return;
        }

        try {
            setAvatarLoading(true);
            setError("");
            setMessage("");

            const formData = new FormData();
            formData.append("avatar", selectedFile);

            const response = await fetch(
                `${API_URL}/users/profile/avatar`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Không thể cập nhật ảnh đại diện"
                );
            }

            onUpdateUser(result.user);

            setSelectedFile(null);
            setPreview(null);
            setMessage("Cập nhật ảnh đại diện thành công!");

        } catch (err) {
            setError(err.message);
        } finally {
            setAvatarLoading(false);
        }
    };

    // Đổi mật khẩu
    const handleChangePassword = async (e) => {
        e.preventDefault();

        try {
            setPasswordLoading(true);
            setError("");
            setMessage("");

            const response = await fetch(
                `${API_URL}/users/profile/password`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword,
                        confirmPassword
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Không thể đổi mật khẩu"
                );
            }

            setMessage("Đổi mật khẩu thành công!");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (err) {
            setError(err.message);
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <div className="container-fluid">

            <div className="mb-4">
                <h3 className="fw-bold mb-1">
                    Hồ sơ cá nhân
                </h3>

                <p className="text-muted mb-0">
                    Quản lý thông tin và bảo mật tài khoản của bạn
                </p>
            </div>

            {message && (
                <div className="alert alert-success alert-dismissible">
                    <i className="bi bi-check-circle me-2"></i>
                    {message}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setMessage("")}
                    ></button>
                </div>
            )}

            {error && (
                <div className="alert alert-danger alert-dismissible">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {error}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError("")}
                    ></button>
                </div>
            )}

            <div className="row g-4">

                {/* THÔNG TIN TÀI KHOẢN */}
                <div className="col-lg-5">

                    <div className="card border-0 shadow-sm h-100">

                        <div className="card-body text-center p-4">

                            <h5 className="fw-bold mb-4">
                                Thông tin tài khoản
                            </h5>

                            <div
                                className="mx-auto mb-3 rounded-circle bg-primary text-white d-flex align-items-center justify-content-center overflow-hidden"
                                style={{
                                    width: "130px",
                                    height: "130px",
                                    fontSize: "38px",
                                    fontWeight: "bold"
                                }}
                            >
                                {(preview || avatarUrl) ? (
                                    <img
                                        src={preview || avatarUrl}
                                        alt="Ảnh đại diện"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover"
                                        }}
                                    />
                                ) : (
                                    initials
                                )}
                            </div>

                            <h5 className="fw-bold mb-1">
                                {displayName}
                            </h5>

                            <span className="badge bg-primary mb-4">
                                {roleNames[user?.role] || user?.role}
                            </span>

                            <div className="text-start border-top pt-3">

                                <div className="mb-3">
                                    <label className="text-muted small">
                                        Họ và tên
                                    </label>

                                    <div className="fw-semibold">
                                        {displayName}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="text-muted small">
                                        Email
                                    </label>

                                    <div className="fw-semibold">
                                        {user?.email}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="text-muted small">
                                        Vai trò
                                    </label>

                                    <div className="fw-semibold">
                                        {roleNames[user?.role] || user?.role}
                                    </div>
                                </div>

                            </div>

                            <hr />

                            <div className="text-start">

                                <label className="form-label fw-semibold">
                                    Thay đổi ảnh đại diện
                                </label>

                                <input
                                    type="file"
                                    className="form-control mb-2"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    disabled={avatarLoading}
                                />

                                <small className="text-muted d-block mb-3">
                                    JPG, PNG hoặc WEBP. Tối đa 5 MB.
                                </small>

                                <button
                                    type="button"
                                    className="btn btn-primary w-100"
                                    onClick={handleUploadAvatar}
                                    disabled={!selectedFile || avatarLoading}
                                >
                                    {avatarLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Đang tải ảnh...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-camera me-2"></i>
                                            Cập nhật ảnh đại diện
                                        </>
                                    )}
                                </button>

                            </div>

                        </div>
                    </div>
                </div>

                {/* ĐỔI MẬT KHẨU */}
                <div className="col-lg-7">

                    <div className="card border-0 shadow-sm">

                        <div className="card-body p-4">

                            <h5 className="fw-bold mb-2">
                                <i className="bi bi-shield-lock me-2 text-primary"></i>
                                Đổi mật khẩu
                            </h5>

                            <p className="text-muted mb-4">
                                Cập nhật mật khẩu để bảo vệ tài khoản của bạn.
                            </p>

                            <form onSubmit={handleChangePassword}>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">
                                        Mật khẩu hiện tại
                                    </label>

                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Nhập mật khẩu hiện tại"
                                        value={currentPassword}
                                        onChange={e => setCurrentPassword(e.target.value)}
                                        autoComplete="current-password"
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">
                                        Mật khẩu mới
                                    </label>

                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Nhập mật khẩu mới"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        minLength={6}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <small className="text-muted">
                                        Mật khẩu phải có ít nhất 6 ký tự.
                                    </small>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Xác nhận mật khẩu mới
                                    </label>

                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Nhập lại mật khẩu mới"
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        minLength={6}
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={passwordLoading}
                                >
                                    {passwordLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Đang cập nhật...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-key me-2"></i>
                                            Xác nhận đổi mật khẩu
                                        </>
                                    )}
                                </button>

                            </form>

                        </div>
                    </div>

                    <div className="alert alert-info mt-4">
                        <i className="bi bi-info-circle me-2"></i>
                        Không chia sẻ mật khẩu của bạn với người khác.
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Profile;
