
const express = require("express");
const router = express.Router();

const {
    createSubmission,
    getMySubmissions,
    getSubmissionsByAssignment,
    getSubmissionById,
    gradeSubmission
} = require("../controllers/SubmissionController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { uploadAssignment } = require("../config/multer");

router.post(
    "/",
    protect,
    authorizeRoles("student"),
    uploadAssignment.array("files", 5),
    createSubmission
);

// Sinh viên xem danh sách bài đã nộp
router.get(
    "/my-submissions",
    protect,
    authorizeRoles("student"),
    getMySubmissions
);

// Giáo viên xem danh sách bài nộp của một bài tập
router.get(
    "/assignment/:assignmentId",
    protect,
    authorizeRoles("admin", "teacher"),
    getSubmissionsByAssignment
);

// Xem chi tiết bài nộp
router.get(
    "/:id",
    protect,
    authorizeRoles("admin", "teacher", "student"),
    getSubmissionById
);

// Giáo viên chấm điểm
router.patch(
    "/:id/grade",
    protect,
    authorizeRoles("admin", "teacher"),
    gradeSubmission
);

module.exports = router;
