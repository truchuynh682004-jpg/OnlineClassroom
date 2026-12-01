
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const mongoose = require("mongoose");
const Lesson = require("../models/Lesson");


// Đăng ký khóa học
const createEnrollment = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user._id;

        // 1. Kiểm tra courseId
        if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
            return res.status(400).json({
                success: false,
                message: "ID khóa học không hợp lệ"
            });
        }

        // 2. Tìm khóa học
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // 3. Chỉ cho phép đăng ký khóa học đã xuất bản
        if (course.status !== "published") {
            return res.status(400).json({
                success: false,
                message: "Khóa học chưa được xuất bản"
            });
        }

        // 4. Kiểm tra đăng ký trước đó
        const existingEnrollment = await Enrollment.findOne({
            student: studentId,
            course: courseId
        });

        if (existingEnrollment) {
            // Nếu đã đăng ký và đang học hoặc đã hoàn thành
            if (existingEnrollment.status !== "cancelled") {
                return res.status(409).json({
                    success: false,
                    message: "Bạn đã đăng ký khóa học này rồi"
                });
            }
        }

        // 5. Kiểm tra số lượng sinh viên
        // maxStudents = 0 nghĩa là không giới hạn
        if (course.maxStudents > 0) {
            const currentStudents = await Enrollment.countDocuments({
                course: courseId,
                status: "active"
            });

            if (currentStudents >= course.maxStudents) {
                return res.status(400).json({
                    success: false,
                    message: "Khóa học đã đủ số lượng sinh viên"
                });
            }
        }

        let enrollment;

        // 6. Nếu đã hủy trước đó thì kích hoạt lại
        if (existingEnrollment) {
            existingEnrollment.status = "active";
            existingEnrollment.progress = 0;
            existingEnrollment.enrolledAt = new Date();
            existingEnrollment.completedAt = null;

            enrollment = await existingEnrollment.save();
        } else {
            // 7. Tạo đăng ký mới
            enrollment = await Enrollment.create({
                student: studentId,
                course: courseId
            });
        }

        // 8. Trả kết quả
        await enrollment.populate([
            { path: "student", select: "fullName email" },
            { path: "course", select: "title description thumbnail status" }
        ]);

        return res.status(201).json({
            success: true,
            message: "Đăng ký khóa học thành công",
            data: enrollment
        });

    } catch (error) {
        console.error("Create enrollment error:", error);

        // Xử lý trường hợp đăng ký trùng do unique index
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Bạn đã đăng ký khóa học này rồi"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi đăng ký khóa học"
        });
    }
};


// Lấy danh sách đăng ký khóa học
const getAllEnrollments = async (req, res) => {
    try {
        let filter = {};

        // 1. Phân quyền theo vai trò
        if (req.user.role === "student") {
            // Student chỉ xem đăng ký của chính mình
            filter.student = req.user._id;
        } 
        else if (req.user.role === "teacher") {
            // Teacher chỉ xem đăng ký các khóa học do mình phụ trách
            const teacherCourses = await Course.find({
                teacher: req.user._id
            }).select("_id");

            const courseIds = teacherCourses.map(course => course._id);

            filter.course = { $in: courseIds };
        }

        // 2. Lọc theo khóa học nếu có
        if (req.query.courseId) {
            if (!mongoose.Types.ObjectId.isValid(req.query.courseId)) {
                return res.status(400).json({
                    success: false,
                    message: "ID khóa học không hợp lệ"
                });
            }

            filter.course = req.query.courseId;
        }

        // Student không được xem đăng ký của người khác
        if (req.user.role === "student") {
            filter.student = req.user._id;
        }

        // 3. Lọc theo trạng thái nếu có
        if (req.query.status) {
            const allowedStatuses = ["active", "completed", "cancelled"];

            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Trạng thái đăng ký không hợp lệ"
                });
            }

            filter.status = req.query.status;
        }

        // 4. Lấy dữ liệu đăng ký
        const enrollments = await Enrollment.find(filter)
            .populate("student", "fullName email role")
            .populate("course", "title description thumbnail status")
            .sort({ enrolledAt: -1 });

        return res.status(200).json({
            success: true,
            total: enrollments.length,
            data: enrollments
        });

    } catch (error) {
        console.error("Get enrollments error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy danh sách đăng ký"
        });
    }
};


 // Lấy chi tiết đăng ký khóa học theo ID
const getEnrollmentById = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Kiểm tra ID hợp lệ
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID đăng ký không hợp lệ"
            });
        }

        // 2. Tìm đăng ký
        const enrollment = await Enrollment.findById(id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông tin đăng ký"
            });
        }

        // 3. Kiểm tra quyền Student
        if (
            req.user.role === "student" &&
            enrollment.student.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem đăng ký này"
            });
        }

        // 4. Kiểm tra quyền Teacher
        if (req.user.role === "teacher") {
            const course = await Course.findById(enrollment.course)
                .select("teacher");

            if (
                !course ||
                course.teacher.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền xem đăng ký này"
                });
            }
        }

        // 5. Populate thông tin sinh viên và khóa học
        await enrollment.populate([
            { path: "student", select: "fullName email role" },
            { path: "course", select: "title description thumbnail status" }
        ]);

        // 6. Trả kết quả
        return res.status(200).json({
            success: true,
            message: "Lấy chi tiết đăng ký thành công",
            data: enrollment
        });

    } catch (error) {
        console.error("Get enrollment detail error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy chi tiết đăng ký"
        });
    }
};

 // Hủy đăng ký khóa học
const cancelEnrollment = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Kiểm tra ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID đăng ký không hợp lệ"
            });
        }

        // 2. Tìm đăng ký
        const enrollment = await Enrollment.findById(id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông tin đăng ký"
            });
        }

        // 3. Kiểm tra quyền Student
        if (
            req.user.role === "student" &&
            enrollment.student.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền hủy đăng ký này"
            });
        }

        // 4. Kiểm tra trạng thái
        if (enrollment.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Đăng ký này đã được hủy trước đó"
            });
        }

        if (enrollment.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Không thể hủy khóa học đã hoàn thành"
            });
        }

        // 5. Cập nhật trạng thái
        enrollment.status = "cancelled";

        await enrollment.save();

        return res.status(200).json({
            success: true,
            message: "Hủy đăng ký khóa học thành công",
            data: enrollment
        });

    } catch (error) {
        console.error("Cancel enrollment error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi hủy đăng ký"
        });
    }
};

// Cập nhật tiến độ học tập
const updateEnrollmentProgress = async (req, res) => {
    try {
        const { id } = req.params;
        const { progress } = req.body;

        // 1. Kiểm tra ID đăng ký
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "ID đăng ký không hợp lệ"
            });
        }

        // 2. Kiểm tra giá trị tiến độ
        if (
            progress === undefined ||
            typeof progress !== "number" ||
            !Number.isFinite(progress) ||
            progress < 0 ||
            progress > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Tiến độ phải là số từ 0 đến 100"
            });
        }

        // 3. Tìm thông tin đăng ký
        const enrollment = await Enrollment.findById(id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông tin đăng ký"
            });
        }

        // 4. Kiểm tra quyền Student
        if (
            req.user.role === "student" &&
            enrollment.student.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền cập nhật đăng ký này"
            });
        }

        // 5. Kiểm tra quyền Teacher
        if (req.user.role === "teacher") {
            const course = await Course.findById(enrollment.course)
                .select("teacher");

            if (
                !course ||
                course.teacher.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền cập nhật đăng ký này"
                });
            }
        }

        // 6. Kiểm tra trạng thái đăng ký
        if (enrollment.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Không thể cập nhật tiến độ đăng ký đã hủy"
            });
        }

        if (enrollment.status === "completed") {
            return res.status(400).json({
                success: false,
                message: "Khóa học đã hoàn thành"
            });
        }

        // 7. Cập nhật tiến độ
        enrollment.progress = progress;

        // 8. Nếu tiến độ đạt 100%, hoàn thành khóa học
        if (progress === 100) {
            enrollment.status = "completed";
            enrollment.completedAt = new Date();
        }

        await enrollment.save();

        return res.status(200).json({
            success: true,
            message: progress === 100
                ? "Đã hoàn thành khóa học"
                : "Cập nhật tiến độ học tập thành công",
            data: enrollment
        });

    } catch (error) {
        console.error("Update enrollment progress error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật tiến độ học tập"
        });
    }
};


// Đánh dấu bài học đã hoàn thành
const completeLesson = async (req, res) => {
    try {
        const { id } = req.params;
        const { lessonId } = req.body;

        // 1. Kiểm tra ID ghi danh và ID bài học
        if (
            !mongoose.Types.ObjectId.isValid(id) ||
            !mongoose.Types.ObjectId.isValid(lessonId)
        ) {
            return res.status(400).json({
                success: false,
                message: "ID ghi danh hoặc ID bài học không hợp lệ"
            });
        }

        // 2. Tìm thông tin ghi danh
        const enrollment = await Enrollment.findById(id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông tin ghi danh"
            });
        }

        // 3. Kiểm tra quyền sinh viên
        if (
            req.user.role !== "student" ||
            enrollment.student.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền cập nhật tiến độ này"
            });
        }

        // 4. Kiểm tra trạng thái ghi danh
        if (enrollment.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Ghi danh không ở trạng thái đang học"
            });
        }

        // 5. Kiểm tra bài học thuộc khóa học và đã xuất bản
        const lesson = await Lesson.findOne({
            _id: lessonId,
            course: enrollment.course,
            status: "published"
        });

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bài học hoặc bài học chưa xuất bản"
            });
        }

        // 6. Kiểm tra bài học đã hoàn thành chưa
        const alreadyCompleted = enrollment.completedLessons.some(
            item => item.toString() === lessonId
        );

        if (alreadyCompleted) {
            return res.status(200).json({
                success: true,
                message: "Bài học này đã được hoàn thành trước đó",
                data: enrollment
            });
        }

        // 7. Thêm bài học vào danh sách hoàn thành
        enrollment.completedLessons.push(lessonId);

        // 8. Đếm tổng số bài học đã xuất bản
        const totalLessons = await Lesson.countDocuments({
            course: enrollment.course,
            status: "published"
        });

        // 9. Tính tiến độ học tập
        const completedCount = enrollment.completedLessons.length;

        enrollment.progress = totalLessons > 0
            ? Math.min(100, Math.round(
                (completedCount / totalLessons) * 100
            ))
            : 0;

        // 10. Cập nhật trạng thái nếu hoàn thành tất cả bài học
        if (totalLessons > 0 && completedCount >= totalLessons) {
            enrollment.progress = 100;
            enrollment.status = "completed";
            enrollment.completedAt = new Date();
        }

        await enrollment.save();

        return res.status(200).json({
            success: true,
            message: "Đánh dấu bài học hoàn thành thành công",
            data: enrollment
        });

    } catch (error) {
        console.error("Complete lesson error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật bài học"
        });
    }
};

module.exports = {
    createEnrollment,
    getAllEnrollments,
    getEnrollmentById,
    cancelEnrollment,
    updateEnrollmentProgress,
    completeLesson
};