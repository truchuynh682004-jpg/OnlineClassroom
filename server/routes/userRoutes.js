
const express = require("express");
const router = express.Router();

const {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateUserStatus,
    deleteUser,
    updateMyAvatar,
    changeMyPassword
} = require("../controllers/UserController");
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { uploadAvatar } = require("../config/multer");

// API lấy danh sách người dùng - Chỉ Admin
router.get("/", protect, authorizeRoles("admin"), getAllUsers);

// API tạo tài khoản Teacher / Student - Chỉ Admin
router.post(
    "/",
    protect,
    authorizeRoles("admin"),
    createUser
);

// API xem chi tiết người dùng - Chỉ Admin
router.get("/:id", protect, authorizeRoles("admin"), getUserById);

// Cập nhật thông tin người dùng - Chỉ Admin
router.put("/:id", protect, authorizeRoles("admin"), updateUser);
// Khóa / mở khóa tài khoản - Chỉ Admin
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin"),
    updateUserStatus
);

// Xóa người dùng - Chỉ Admin
router.delete("/:id", protect, authorizeRoles("admin"), deleteUser);

// Cập nhật ảnh đại diện của tài khoản đang đăng nhập
router.patch(
    "/profile/avatar",
    protect,
    uploadAvatar.single("avatar"),
    updateMyAvatar
);

// Đổi mật khẩu của tài khoản đang đăng nhập
router.patch(
    "/profile/password",
    protect,
    changeMyPassword
);

module.exports = router;
