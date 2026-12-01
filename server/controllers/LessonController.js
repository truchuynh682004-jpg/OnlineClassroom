
const Lesson = require("../models/Lesson");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

// Lấy danh sách bài học theo khóa học

const getLessonsByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học."
            });
        }

        // Kiểm tra quyền truy cập của giảng viên
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem bài học của khóa học này."
            });
        }

        // Kiểm tra sinh viên đã ghi danh khóa học
        if (req.user.role === "student") {
            const enrollment = await Enrollment.findOne({
                student: req.user._id,
                course: courseId,
                status: { $in: ["active", "completed"] }
            });

            if (!enrollment) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn cần ghi danh khóa học để xem bài học."
                });
            }
        }

        const lessons = await Lesson.find({
            course: courseId,
            status: "published"
        }).sort({
            chapterOrder: 1,
            lessonOrder: 1
        });

        return res.status(200).json({
            success: true,
            total: lessons.length,
            data: lessons
        });

    } catch (error) {
        console.error("Get lessons error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy danh sách bài học."
        });
    }
};


// Tạo bài học mới

const createLesson = async (req, res) => {
    try {
        const {
            course,
            chapterTitle,
            chapterOrder,
            title,
            content,
            type,
            url,
            lessonOrder,
            duration,
            status
        } = req.body;

        // Kiểm tra thông tin bắt buộc
        if (
            !course ||
            !chapterTitle?.trim() ||
            !title?.trim() ||
            chapterOrder === undefined ||
            lessonOrder === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin bắt buộc."
            });
        }

        // Kiểm tra thứ tự chương và bài học
        if (
            !Number.isInteger(Number(chapterOrder)) ||
            Number(chapterOrder) < 1 ||
            !Number.isInteger(Number(lessonOrder)) ||
            Number(lessonOrder) < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Thứ tự chương và bài học phải là số nguyên lớn hơn 0."
            });
        }

        // Kiểm tra thời lượng
        if (
            duration !== undefined &&
            (!Number.isFinite(Number(duration)) || Number(duration) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Thời lượng bài học không hợp lệ."
            });
        }

        // Kiểm tra khóa học
        const courseData = await Course.findById(course);

        if (!courseData) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học."
            });
        }

        // Giảng viên chỉ được tạo bài học cho khóa học của mình
        if (
            req.user.role === "teacher" &&
            courseData.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền thêm bài học vào khóa học này."
            });
        }

        // Kiểm tra bài học trùng thứ tự trong cùng chương
        const existingLesson = await Lesson.findOne({
            course,
            chapterOrder: Number(chapterOrder),
            lessonOrder: Number(lessonOrder)
        });

        if (existingLesson) {
            return res.status(409).json({
                success: false,
                message: "Thứ tự bài học này đã tồn tại trong chương."
            });
        }

        const lesson = await Lesson.create({
            course,
            chapterTitle: chapterTitle.trim(),
            chapterOrder: Number(chapterOrder),
            title: title.trim(),
            content,
            type,
            url,
            lessonOrder: Number(lessonOrder),
            duration: duration === undefined ? 0 : Number(duration),
            status
        });

        return res.status(201).json({
            success: true,
            message: "Tạo bài học thành công.",
            data: lesson
        });

    } catch (error) {
        console.error("Create lesson error:", error);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi khi tạo bài học."
        });
    }
};


// Cập nhật bài học

const updateLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài học."
            });
        }

        // Kiểm tra khóa học hiện tại
        const course = await Course.findById(lesson.course);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học chứa bài học."
            });
        }

        // Giảng viên chỉ được sửa bài học của mình
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền chỉnh sửa bài học này."
            });
        }

        // Không cho phép thay đổi khóa học chứa bài học
        if (req.body.course !== undefined) {
            return res.status(400).json({
                success: false,
                message: "Không được thay đổi khóa học của bài học."
            });
        }

        // Kiểm tra tiêu đề chương
        if (
            req.body.chapterTitle !== undefined &&
            (!req.body.chapterTitle.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Tên chương không được để trống."
            });
        }

        // Kiểm tra tên bài học
        if (
            req.body.title !== undefined &&
            (!req.body.title.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Tên bài học không được để trống."
            });
        }

        // Kiểm tra thứ tự chương và bài học
        for (const field of ["chapterOrder", "lessonOrder"]) {
            if (
                req.body[field] !== undefined &&
                (
                    !Number.isInteger(Number(req.body[field])) ||
                    Number(req.body[field]) < 1
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Thứ tự chương và bài học phải là số nguyên lớn hơn 0."
                });
            }
        }

        // Kiểm tra thời lượng
        if (
            req.body.duration !== undefined &&
            (
                !Number.isFinite(Number(req.body.duration)) ||
                Number(req.body.duration) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Thời lượng bài học không hợp lệ."
            });
        }

        // Xác định thứ tự mới
        const newChapterOrder =
            req.body.chapterOrder !== undefined
                ? Number(req.body.chapterOrder)
                : lesson.chapterOrder;

        const newLessonOrder =
            req.body.lessonOrder !== undefined
                ? Number(req.body.lessonOrder)
                : lesson.lessonOrder;

        // Kiểm tra trùng thứ tự trong cùng chương
        const existingLesson = await Lesson.findOne({
            _id: { $ne: lesson._id },
            course: lesson.course,
            chapterOrder: newChapterOrder,
            lessonOrder: newLessonOrder
        });

        if (existingLesson) {
            return res.status(409).json({
                success: false,
                message: "Thứ tự bài học này đã tồn tại trong chương."
            });
        }

        // Các trường được phép cập nhật
        const allowedFields = [
            "chapterTitle",
            "chapterOrder",
            "title",
            "content",
            "type",
            "url",
            "lessonOrder",
            "duration",
            "status"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                lesson[field] = req.body[field];
            }
        });

        // Chuyển đổi dữ liệu số
        lesson.chapterOrder = newChapterOrder;
        lesson.lessonOrder = newLessonOrder;

        if (req.body.duration !== undefined) {
            lesson.duration = Number(req.body.duration);
        }

        await lesson.save();

        return res.status(200).json({
            success: true,
            message: "Cập nhật bài học thành công.",
            data: lesson
        });

    } catch (error) {
        console.error("Update lesson error:", error);

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi khi cập nhật bài học."
        });
    }
};

// Xóa bài học
const deleteLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài học."
            });
        }

        const course = await Course.findById(lesson.course);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học chứa bài học này."
            });
        }

        // Giáo viên chỉ được xóa bài học trong khóa học của mình
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xóa bài học này."
            });
        }

        await lesson.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Xóa bài học thành công."
        });

    } catch (error) {
        console.error("Delete lesson error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "ID bài học không hợp lệ."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi khi xóa bài học."
        });
    }
};

module.exports = {
    getLessonsByCourse,
    createLesson,
    updateLesson,
    deleteLesson
};
