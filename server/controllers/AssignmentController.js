
const Assignment = require("../models/Assignment");
const Course = require("../models/Course");
const mongoose = require("mongoose");

// ==========================================
// 1. TẠO BÀI TẬP
// POST /api/assignments
// ==========================================
const createAssignment = async (req, res) => {
    try {
        const {
            title,
            description,
            courseId,
            dueDate,
            maxScore,
            submissionTypes,
            attachments,
            status
        } = req.body;

        if (!title || !description || !courseId || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ tiêu đề, mô tả, khóa học và hạn nộp"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                success: false,
                message: "ID khóa học không hợp lệ"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // Giáo viên chỉ được tạo bài tập trong khóa học của mình
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền tạo bài tập cho khóa học này"
            });
        }

        if (new Date(dueDate) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Hạn nộp bài phải nằm trong tương lai"
            });
        }

        const assignment = await Assignment.create({
            title,
            description,
            course: courseId,
            teacher: course.teacher,
            dueDate,
            maxScore,
            submissionTypes,
            attachments,
            status: req.user.role === "teacher"
                ? (status === "published" ? "published" : "draft")
                : status || "draft"
        });

        const result = await Assignment.findById(assignment._id)
            .populate("course", "title")
            .populate("teacher", "fullName email");

        return res.status(201).json({
            success: true,
            message: "Tạo bài tập thành công",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi tạo bài tập",
            error: error.message
        });
    }
};

// ==========================================
// 2. LẤY DANH SÁCH BÀI TẬP
// GET /api/assignments
// ==========================================
const getAllAssignments = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role === "teacher") {
            const teacherCourses = await Course.find({
                teacher: req.user._id
            }).select("_id");

            filter.course = {
                $in: teacherCourses.map(course => course._id)
            };
        }

        if (req.user.role === "student") {
            filter.status = "published";

            const Enrollment = require("../models/Enrollment");

const enrollments = await Enrollment.find({
    student: req.user._id,
    status: {
        $in: ["active", "completed"]
    }
}).select("course");

            filter.course = {
                $in: enrollments.map(item => item.course)
            };
        }

        if (req.query.courseId) {
            if (!mongoose.Types.ObjectId.isValid(req.query.courseId)) {
                return res.status(400).json({
                    success: false,
                    message: "ID khóa học không hợp lệ"
                });
            }

            const requestedCourseId = req.query.courseId;

            if (
                req.user.role === "teacher" &&
                !filter.course.$in.some(
                    id => id.toString() === requestedCourseId
                )
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền xem bài tập của khóa học này"
                });
            }

            if (
                req.user.role === "student" &&
                !filter.course.$in.some(
                    id => id.toString() === requestedCourseId
                )
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn chưa đăng ký khóa học này"
                });
            }

            filter.course = requestedCourseId;
        }

        if (req.user.role !== "student" && req.query.status) {
            filter.status = req.query.status;
        }

        const assignments = await Assignment.find(filter)
            .populate("course", "title")
            .populate("teacher", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            total: assignments.length,
            data: assignments
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy danh sách bài tập",
            error: error.message
        });
    }
};

// ==========================================
// 3. LẤY CHI TIẾT BÀI TẬP
// GET /api/assignments/:id
// ==========================================
const getAssignmentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID bài tập không hợp lệ"
            });
        }

        const assignment = await Assignment.findById(id)
            .populate("course", "title teacher")
            .populate("teacher", "fullName email");

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài tập"
            });
        }

        if (req.user.role === "teacher") {
            if (
                assignment.teacher._id.toString() !==
                req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền xem bài tập này"
                });
            }
        }

        if (req.user.role === "student") {
            if (assignment.status !== "published") {
                return res.status(403).json({
                    success: false,
                    message: "Bài tập chưa được đăng"
                });
            }

            const Enrollment = require("../models/Enrollment");

            const enrolled = await Enrollment.exists({
                student: req.user._id,
                course: assignment.course._id,
                status: "active"
            });

            if (!enrolled) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn chưa đăng ký khóa học này"
                });
            }
        }

        return res.status(200).json({
            success: true,
            data: assignment
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy chi tiết bài tập",
            error: error.message
        });
    }
};

// ==========================================
// 4. CẬP NHẬT BÀI TẬP
// PUT /api/assignments/:id
// ==========================================
const updateAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID bài tập không hợp lệ"
            });
        }

        const assignment = await Assignment.findById(id);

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
                message: "Bạn không có quyền sửa bài tập này"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "dueDate",
            "maxScore",
            "submissionTypes",
            "attachments",
            "status"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                assignment[field] = req.body[field];
            }
        });

        if (
            assignment.dueDate &&
            new Date(assignment.dueDate) <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Hạn nộp bài phải nằm trong tương lai"
            });
        }

        await assignment.save();

        const result = await Assignment.findById(id)
            .populate("course", "title")
            .populate("teacher", "fullName email");

        return res.status(200).json({
            success: true,
            message: "Cập nhật bài tập thành công",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi cập nhật bài tập",
            error: error.message
        });
    }
};

// ==========================================
// 5. XÓA BÀI TẬP
// DELETE /api/assignments/:id
// ==========================================
const deleteAssignment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID bài tập không hợp lệ"
            });
        }

        const assignment = await Assignment.findById(id);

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
                message: "Bạn không có quyền xóa bài tập này"
            });
        }

        // Không xóa bài tập nếu đã có sinh viên nộp bài
        const Submission = require("../models/Submission");

        const hasSubmissions = await Submission.exists({
            assignment: id
        });

        if (hasSubmissions) {
            return res.status(409).json({
                success: false,
                message: "Không thể xóa bài tập đã có sinh viên nộp bài"
            });
        }

        await Assignment.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Xóa bài tập thành công"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi xóa bài tập",
            error: error.message
        });
    }
};

module.exports = {
    createAssignment,
    getAllAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment
};
