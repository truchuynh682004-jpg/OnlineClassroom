
const Submission = require("../models/Submission");
const Assignment = require("../models/Assignment");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const mongoose = require("mongoose");

// ==========================================
// 1. SINH VIÊN NỘP BÀI
// POST /api/submissions
// ==========================================
const createSubmission = async (req, res) => {
    try {
        const { assignmentId, content } = req.body;

// Nhận danh sách file từ Multer
const uploadedFiles = (req.files || []).map(file => ({
    fileName: file.originalname,
    fileUrl: `/uploads/assignments/${file.filename}`,
    fileType: file.mimetype,
    fileSize: file.size
}));

        if (!assignmentId || !mongoose.Types.ObjectId.isValid(assignmentId)) {
            return res.status(400).json({
                success: false,
                message: "ID bài tập không hợp lệ"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment || assignment.status !== "published") {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài tập hoặc bài tập chưa được đăng"
            });
        }

        const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: assignment.course,
    status: { $in: ["active", "completed"] }
});

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "Bạn chưa đăng ký khóa học này"
            });
        }

        const allowedTypes = assignment.submissionTypes || [];

        if (content && !allowedTypes.includes("text")) {
            return res.status(400).json({
                success: false,
                message: "Bài tập không cho phép nộp văn bản"
            });
        }

        if (uploadedFiles.length > 0 && !allowedTypes.includes("file")) {
    return res.status(400).json({
        success: false,
        message: "Bài tập không cho phép nộp tệp"
    });
}
if ((!content || !content.trim()) && uploadedFiles.length === 0) {
    return res.status(400).json({
        success: false,
        message: "Vui lòng nhập nội dung hoặc đính kèm tệp bài làm"
    });
}

        const now = new Date();
        const isLate = now > new Date(assignment.dueDate);

        let submission = await Submission.findOne({
            student: req.user._id,
            assignment: assignmentId
        });

        if (submission) {
            if (submission.status === "graded") {
                return res.status(400).json({
                    success: false,
                    message: "Bài đã được chấm điểm, không thể nộp lại"
                });
            }

            submission.content = content || "";
            submission.files = uploadedFiles;
            submission.submittedAt = now;
            submission.isLate = isLate;
            submission.status = "submitted";
            submission.score = null;
            submission.feedback = "";
            submission.gradedBy = null;
            submission.gradedAt = null;

            await submission.save();
        } else {
            submission = await Submission.create({
                student: req.user._id,
                assignment: assignmentId,
                content: content || "",
                files: uploadedFiles,
                submittedAt: now,
                isLate
            });
        }

        const result = await Submission.findById(submission._id)
            .populate("student", "fullName email")
            .populate("assignment", "title dueDate maxScore");

        return res.status(201).json({
            success: true,
            message: "Nộp bài thành công",
            data: result
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Bài tập đã được nộp trước đó"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi khi nộp bài",
            error: error.message
        });
    }
};

// ==========================================
// 2. SINH VIÊN XEM BÀI ĐÃ NỘP
// GET /api/submissions/my-submissions
// ==========================================
const getMySubmissions = async (req, res) => {
    try {
        const submissions = await Submission.find({
            student: req.user._id
        })
            .populate("assignment", "title dueDate maxScore status")
            .sort({ submittedAt: -1 });

        return res.status(200).json({
            success: true,
            total: submissions.length,
            data: submissions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy bài nộp của bạn",
            error: error.message
        });
    }
};

// ==========================================
// 3. GIÁO VIÊN XEM DANH SÁCH BÀI NỘP
// GET /api/submissions/assignment/:assignmentId
// ==========================================
const getSubmissionsByAssignment = async (req, res) => {
    try {
        const { assignmentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
            return res.status(400).json({
                success: false,
                message: "ID bài tập không hợp lệ"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài tập"
            });
        }

        if (
            req.user.role === "teacher" &&
            assignment.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem bài nộp của bài tập này"
            });
        }

        const submissions = await Submission.find({
            assignment: assignmentId
        })
            .populate("student", "fullName email")
            .populate("gradedBy", "fullName")
            .sort({ submittedAt: -1 });

        return res.status(200).json({
            success: true,
            total: submissions.length,
            data: submissions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy danh sách bài nộp",
            error: error.message
        });
    }
};

// ==========================================
// 4. XEM CHI TIẾT BÀI NỘP
// GET /api/submissions/:id
// ==========================================
const getSubmissionById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID bài nộp không hợp lệ"
            });
        }

        const submission = await Submission.findById(id)
            .populate("student", "fullName email")
            .populate("assignment", "title dueDate maxScore course")
            .populate("gradedBy", "fullName email");

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài nộp"
            });
        }

        if (
            req.user.role === "student" &&
            submission.student._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem bài nộp này"
            });
        }

        if (req.user.role === "teacher") {
            const assignment = await Assignment.findById(
                submission.assignment._id
            );

            if (
                !assignment ||
                assignment.teacher.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền xem bài nộp này"
                });
            }
        }

        return res.status(200).json({
            success: true,
            data: submission
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy chi tiết bài nộp",
            error: error.message
        });
    }
};

// ==========================================
// 5. GIÁO VIÊN CHẤM ĐIỂM
// PATCH /api/submissions/:id/grade
// ==========================================
const gradeSubmission = async (req, res) => {
    try {
        const { id } = req.params;
        const { score, feedback } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID bài nộp không hợp lệ"
            });
        }

        if (
            score === undefined ||
            score === null ||
            !Number.isFinite(Number(score))
        ) {
            return res.status(400).json({
                success: false,
                message: "Điểm số không hợp lệ"
            });
        }

        const submission = await Submission.findById(id)
            .populate("assignment");

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài nộp"
            });
        }

        const assignment = submission.assignment;

        if (
            req.user.role === "teacher" &&
            assignment.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền chấm bài này"
            });
        }

        const numericScore = Number(score);

        if (
            numericScore < 0 ||
            numericScore > assignment.maxScore
        ) {
            return res.status(400).json({
                success: false,
                message: `Điểm phải nằm trong khoảng từ 0 đến ${assignment.maxScore}`
            });
        }

        submission.score = numericScore;
        submission.feedback = feedback || "";
        submission.status = "graded";
        submission.gradedBy = req.user._id;
        submission.gradedAt = new Date();

        await submission.save();

        const result = await Submission.findById(id)
            .populate("student", "fullName email")
            .populate("assignment", "title maxScore")
            .populate("gradedBy", "fullName email");

        return res.status(200).json({
            success: true,
            message: "Chấm điểm bài tập thành công",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi chấm điểm bài tập",
            error: error.message
        });
    }
};

module.exports = {
    createSubmission,
    getMySubmissions,
    getSubmissionsByAssignment,
    getSubmissionById,
    gradeSubmission
};
