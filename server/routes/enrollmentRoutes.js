
const express = require("express");
const router = express.Router();

const {
    createEnrollment,
    getAllEnrollments,
    getEnrollmentById,
    cancelEnrollment,
    updateEnrollmentProgress,
    completeLesson
} = require("../controllers/EnrollmentController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Sinh viên đăng ký khóa học
router.post(
    "/",
    protect,
    authorizeRoles("student"),
    createEnrollment
);

// Lấy danh sách đăng ký khóa học
router.get(
    "/",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getAllEnrollments
);

// Xem chi tiết đăng ký khóa học
router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getEnrollmentById
);
// Hủy đăng ký khóa học
router.patch(
    "/:id/cancel",
    protect,
    authorizeRoles("admin", "student"),
    cancelEnrollment
);
// Cập nhật tiến độ học tập
router.patch(
    "/:id/progress",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    updateEnrollmentProgress
);

// Sinh viên đánh dấu bài học hoàn thành
router.patch(
    "/:id/complete-lesson",
    protect,
    authorizeRoles("student"),
    completeLesson
);

module.exports = router;
