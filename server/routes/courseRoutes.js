
const express = require("express");
const router = express.Router();

const {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    updateCourseStatus,
    addCourseMaterial
} = require("../controllers/CourseController");


const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { uploadMaterial } = require("../config/multer");

// Lấy danh sách khóa học
router.get(
    "/",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getAllCourses
);

// Thêm khóa học - Chỉ giảng viên
router.post(
    "/",
    protect,
    authorizeRoles("admin", "teacher"),
    createCourse
);
// Xem chi tiết khóa học
router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getCourseById
);

// Cập nhật khóa học
router.put(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher"),
    updateCourse
);
// Xóa khóa học
router.delete(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher"),
    deleteCourse
);
// Cập nhật trạng thái khóa học
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("admin", "teacher"),
    updateCourseStatus
);
router.post(
    "/:id/materials",
    protect,
    authorizeRoles("teacher"),
    uploadMaterial.single("file"),
    addCourseMaterial
);

module.exports = router;
