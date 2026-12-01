
const express = require("express");
const router = express.Router();

const {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
} = require("../controllers/CategoryController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Thêm danh mục - Chỉ Admin
router.post("/", protect, authorizeRoles("admin"), createCategory);
// Lấy danh mục Admin-giao viên
router.get(
    "/",
    protect,
    authorizeRoles("admin", "teacher"),
    getAllCategories
);

// Xem chi tiết danh mục - Chỉ Admin
router.get("/:id", protect, authorizeRoles("admin"), getCategoryById);

// Cập nhật danh mục - Chỉ Admin
router.put("/:id", protect, authorizeRoles("admin"), updateCategory);

// Xóa danh mục - Chỉ Admin
router.delete("/:id", protect, authorizeRoles("admin"), deleteCategory);

module.exports = router;
