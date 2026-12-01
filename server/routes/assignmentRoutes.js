
const express = require("express");
const router = express.Router();

const {
    createAssignment,
    getAllAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment
} = require("../controllers/AssignmentController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Lấy danh sách bài tập
router.get(
    "/",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getAllAssignments
);

// Tạo bài tập - chỉ Teacher
router.post(
    "/",
    protect,
    authorizeRoles("teacher"),
    createAssignment
);

// Xem chi tiết bài tập
router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getAssignmentById
);

// Cập nhật bài tập - Admin và Teacher
router.put(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher"),
    updateAssignment
);

// Xóa bài tập - Admin và Teacher
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher"),
    deleteAssignment
);

module.exports = router;
