
const express = require("express");
const router = express.Router();

const {
    getLessonsByCourse,
    createLesson,
    updateLesson,
    deleteLesson
} = require("../controllers/LessonController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Lấy danh sách bài học theo khóa học
router.get(
    "/course/:courseId",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getLessonsByCourse
);

// Tạo bài học
router.post(
    "/",
    protect,
    authorizeRoles("admin", "teacher"),
    createLesson
);

// Cập nhật bài học
router.put(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher"),
    updateLesson
);

// Xóa bài học
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher"),
    deleteLesson
);

module.exports = router;
