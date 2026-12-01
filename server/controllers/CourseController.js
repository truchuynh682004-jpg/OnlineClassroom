
const Course = require("../models/Course");
const User = require("../models/User");
const Category = require("../models/Category");
const mongoose = require("mongoose");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");


// Thêm khóa học
const createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            thumbnail,
            level,
            status,
            maxStudents,
            materials,
            teacherId
        } = req.body;

        // 1. Kiểm tra thông tin bắt buộc
        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Tên khóa học không được để trống"
            });
        }

        if (
            !description ||
            typeof description !== "string" ||
            !description.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Mô tả khóa học không được để trống"
            });
        }

        // 2. Xác định giảng viên phụ trách
        let teacher;

        if (req.user.role === "admin") {
            // Admin phải chọn giảng viên phụ trách
            if (!teacherId || !mongoose.isValidObjectId(teacherId)) {
                return res.status(400).json({
                    success: false,
                    message: "Vui lòng chọn giảng viên hợp lệ"
                });
            }

            teacher = await User.findOne({
                _id: teacherId,
                role: "teacher"
            });

            if (!teacher) {
                return res.status(404).json({
                    success: false,
                    message: "Không tìm thấy tài khoản giảng viên"
                });
            }

        } else if (req.user.role === "teacher") {
            // Teacher tự động phụ trách khóa học của mình
            teacher = await User.findById(req.user._id);

            if (!teacher || teacher.role !== "teacher") {
                return res.status(403).json({
                    success: false,
                    message: "Tài khoản giảng viên không hợp lệ"
                });
            }

        } else {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền tạo khóa học"
            });
        }

        // 3. Kiểm tra danh mục
        if (category) {
            if (!mongoose.isValidObjectId(category)) {
                return res.status(400).json({
                    success: false,
                    message: "ID danh mục không hợp lệ"
                });
            }

            const existingCategory = await Category.findOne({
                _id: category,
                status: "active"
            });

            if (!existingCategory) {
                return res.status(404).json({
                    success: false,
                    message: "Danh mục không tồn tại hoặc đã bị vô hiệu hóa"
                });
            }
        }

        // 4. Kiểm tra trạng thái khóa học
        const allowedStatuses = ["draft", "published"];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái khóa học không hợp lệ"
            });
        }

        // 5. Kiểm tra cấp độ
        const allowedLevels = [
            "beginner",
            "intermediate",
            "advanced"
        ];

        if (level && !allowedLevels.includes(level)) {
            return res.status(400).json({
                success: false,
                message: "Cấp độ khóa học không hợp lệ"
            });
        }

        // 6. Kiểm tra số sinh viên tối đa
        const studentLimit = Number(maxStudents ?? 0);

        if (!Number.isInteger(studentLimit) || studentLimit < 0) {
            return res.status(400).json({
                success: false,
                message: "Số lượng sinh viên phải là số nguyên không âm"
            });
        }

        // 7. Tạo khóa học
        const newCourse = await Course.create({
            title: title.trim(),
            description: description.trim(),
            teacher: teacher._id,
            category: category || null,
            thumbnail: thumbnail || "",
            level: level || "beginner",
            status: status || "draft",
            maxStudents: studentLimit,
            materials: materials || []
        });

        // 8. Lấy thông tin sau khi tạo
        const course = await Course.findById(newCourse._id)
            .populate("teacher", "fullName email")
            .populate("category", "name code");

        return res.status(201).json({
            success: true,
            message: "Thêm khóa học thành công",
            data: course
        });

    } catch (error) {
        console.error("Create course error:", error);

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
            message: "Lỗi máy chủ khi thêm khóa học"
        });
    }
};



// Lấy danh sách khóa học
const getAllCourses = async (req, res) => {
    try {
        const {
            status,
            level,
            category,
            page = 1,
            limit = 10,
            search
        } = req.query;

        // 1. Tạo điều kiện lọc
        const filter = {};

        // Admin xem tất cả khóa học
        // Teacher chỉ xem khóa học do mình tạo
        // Student chỉ xem khóa học đã xuất bản
        if (req.user.role === "teacher") {
            filter.teacher = req.user._id;
        } else if (req.user.role === "student") {
            filter.status = "published";
        }

        // 2. Lọc theo trạng thái
        if (status) {
            if (!["draft", "published", "archived"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Trạng thái khóa học không hợp lệ"
                });
            }

            // Student không được xem khóa học chưa xuất bản
            if (req.user.role === "student" && status !== "published") {
                return res.status(403).json({
                    success: false,
                    message: "Bạn không có quyền xem khóa học này"
                });
            }

            filter.status = status;
        }

        // 3. Lọc theo cấp độ
        if (level) {
            if (!["beginner", "intermediate", "advanced"].includes(level)) {
                return res.status(400).json({
                    success: false,
                    message: "Cấp độ khóa học không hợp lệ"
                });
            }

            filter.level = level;
        }

        // 4. Lọc theo danh mục
        if (category) {
            if (!mongoose.isValidObjectId(category)) {
                return res.status(400).json({
                    success: false,
                    message: "ID danh mục không hợp lệ"
                });
            }

            filter.category = category;
        }

        // 5. Tìm kiếm theo tên khóa học
        if (search && search.trim()) {
            filter.title = {
                $regex: search.trim(),
                $options: "i"
            };
        }

        // 6. Kiểm tra và chuẩn hóa phân trang
        const currentPage = Math.max(parseInt(page, 10) || 1, 1);
        const pageLimit = Math.min(
            Math.max(parseInt(limit, 10) || 10, 1),
            100
        );

        const skip = (currentPage - 1) * pageLimit;

        // 7. Lấy danh sách khóa học
        const [courses, total] = await Promise.all([
            Course.find(filter)
                .populate("teacher", "fullName email")
                .populate("category", "name code")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Course.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách khóa học thành công",
            pagination: {
                total,
                page: currentPage,
                limit: pageLimit,
                totalPages: Math.ceil(total / pageLimit)
            },
            data: courses
        });

    } catch (error) {
        console.error("Get all courses error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy danh sách khóa học"
        });
    }
};


 // Xem chi tiết khóa học
const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Kiểm tra ID hợp lệ
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID khóa học không hợp lệ"
            });
        }

        // 2. Tìm khóa học và lấy thông tin liên quan
        const course = await Course.findById(id)
            .populate("teacher", "fullName email")
            .populate("category", "name code");

        // 3. Kiểm tra khóa học tồn tại
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // 4. Kiểm tra quyền xem khóa học
        if (
            req.user.role === "teacher" &&
            course.teacher._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem khóa học này"
            });
        }

        if (
            req.user.role === "student" &&
            course.status !== "published"
        ) {
            return res.status(403).json({
                success: false,
                message: "Khóa học chưa được xuất bản"
            });
        }

        // 5. Trả về thông tin khóa học
        return res.status(200).json({
            success: true,
            message: "Lấy thông tin khóa học thành công",
            data: course
        });

    } catch (error) {
        console.error("Get course by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy thông tin khóa học"
        });
    }
};


 // Cập nhật khóa học
const updateCourse = async (req, res) => {
    try {
        const { id } = req.params;

const {
    title,
    description,
    category,
    thumbnail,
    level,
    maxStudents,
    materials,
    teacherId
} = req.body;

        // 1. Kiểm tra ID khóa học
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID khóa học không hợp lệ"
            });
        }

        // 2. Tìm khóa học
        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // 3. Kiểm tra quyền cập nhật
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền cập nhật khóa học này"
            });
        }
        // Cập nhật giảng viên phụ trách - Chỉ Admin
if (teacherId !== undefined && req.user.role === "admin") {

    if (!mongoose.isValidObjectId(teacherId)) {
        return res.status(400).json({
            success: false,
            message: "ID giảng viên không hợp lệ"
        });
    }

    const teacher = await User.findOne({
        _id: teacherId,
        role: "teacher"
    });

    if (!teacher) {
        return res.status(404).json({
            success: false,
            message: "Không tìm thấy tài khoản giảng viên"
        });
    }

    course.teacher = teacher._id;
}

        // 4. Kiểm tra dữ liệu đầu vào
        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Tên khóa học không được để trống"
                });
            }

            course.title = title.trim();
        }

        if (description !== undefined) {
            if (
                typeof description !== "string" ||
                !description.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Mô tả khóa học không được để trống"
                });
            }

            course.description = description.trim();
        }

        // 5. Kiểm tra danh mục
        if (category !== undefined) {
            if (category === null || category === "") {
                course.category = null;
            } else {
                if (!mongoose.isValidObjectId(category)) {
                    return res.status(400).json({
                        success: false,
                        message: "ID danh mục không hợp lệ"
                    });
                }

                const existingCategory = await Category.findOne({
                    _id: category,
                    status: "active"
                });

                if (!existingCategory) {
                    return res.status(404).json({
                        success: false,
                        message: "Danh mục không tồn tại hoặc đã bị vô hiệu hóa"
                    });
                }

                course.category = category;
            }
        }

        // 6. Cập nhật ảnh đại diện
        if (thumbnail !== undefined) {
            course.thumbnail = thumbnail;
        }

        // 7. Cập nhật cấp độ
        if (level !== undefined) {
            if (
                !["beginner", "intermediate", "advanced"].includes(level)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Cấp độ khóa học không hợp lệ"
                });
            }

            course.level = level;
        }

        // 8. Cập nhật số lượng sinh viên tối đa
        if (maxStudents !== undefined) {
            if (
                !Number.isInteger(maxStudents) ||
                maxStudents < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Số lượng sinh viên phải là số nguyên không âm"
                });
            }

            course.maxStudents = maxStudents;
        }

        // 9. Cập nhật tài liệu
        if (materials !== undefined) {
            if (!Array.isArray(materials)) {
                return res.status(400).json({
                    success: false,
                    message: "Danh sách tài liệu phải là một mảng"
                });
            }

            course.materials = materials;
        }

        // 10. Lưu dữ liệu
        await course.save();

        // 11. Lấy thông tin sau cập nhật
        const updatedCourse = await Course.findById(id)
            .populate("teacher", "fullName email")
            .populate("category", "name code");

        return res.status(200).json({
            success: true,
            message: "Cập nhật khóa học thành công",
            data: updatedCourse
        });

    } catch (error) {
        console.error("Update course error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Dữ liệu không hợp lệ"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật khóa học"
        });
    }
};


// Xóa khóa học
const deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Kiểm tra ID khóa học
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID khóa học không hợp lệ"
            });
        }

        // 2. Tìm khóa học
        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // 3. Kiểm tra quyền xóa
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xóa khóa học này"
            });
        }

        // 4. Kiểm tra sinh viên đã đăng ký khóa học
        const hasEnrollments = await Enrollment.exists({
            course: id
        });

        if (hasEnrollments) {
            return res.status(409).json({
                success: false,
                message: "Không thể xóa khóa học vì đã có sinh viên đăng ký"
            });
        }

        // 5. Kiểm tra bài tập thuộc khóa học
        const hasAssignments = await Assignment.exists({
            course: id
        });

        if (hasAssignments) {
            return res.status(409).json({
                success: false,
                message: "Không thể xóa khóa học vì đã có bài tập"
            });
        }

        // 6. Xóa khóa học
        await Course.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Xóa khóa học thành công",
            data: {
                id: course._id,
                title: course.title
            }
        });

    } catch (error) {
        console.error("Delete course error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi xóa khóa học"
        });
    }
};


 // Cập nhật trạng thái khóa học
const updateCourseStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // 1. Kiểm tra ID khóa học
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID khóa học không hợp lệ"
            });
        }

        // 2. Kiểm tra trạng thái
        const allowedStatuses = [
            "draft",
            "published",
            "archived"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái không hợp lệ. Chỉ chấp nhận draft, published hoặc archived"
            });
        }

        // 3. Tìm khóa học
        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // 4. Kiểm tra quyền cập nhật
        if (
            req.user.role === "teacher" &&
            course.teacher.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền thay đổi trạng thái khóa học này"
            });
        }

        // 5. Cập nhật trạng thái
        course.status = status;

        await course.save();

        // 6. Lấy thông tin sau cập nhật
        const updatedCourse = await Course.findById(id)
            .populate("teacher", "fullName email")
            .populate("category", "name code");

        return res.status(200).json({
            success: true,
            message: "Cập nhật trạng thái khóa học thành công",
            data: updatedCourse
        });

    } catch (error) {
        console.error("Update course status error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật trạng thái khóa học"
        });
    }
};

// Thêm tài liệu vào khóa học
const addCourseMaterial = async (req, res) => {
    try {
        const { title, type, description, url } = req.body;
        const courseId = req.params.id;

        // Kiểm tra tên tài liệu
        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập tên tài liệu"
            });
        }

        // Tìm khóa học
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khóa học"
            });
        }

        // Chỉ giảng viên sở hữu khóa học mới được thêm tài liệu
        if (course.teacher.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền thêm tài liệu vào khóa học này"
            });
        }

        // Xác định đường dẫn tài liệu
        let materialUrl = url || "";
        let materialType = type || "other";

        if (req.file) {
            materialUrl = `/uploads/materials/${req.file.filename}`;

            const extension = require("path")
                .extname(req.file.originalname)
                .toLowerCase();

            if (extension === ".pdf") {
                materialType = "pdf";
            } else {
                materialType = "other";
            }
        }

        // Kiểm tra loại tài liệu
        const allowedTypes = ["pdf", "video", "reading", "other"];

        if (!allowedTypes.includes(materialType)) {
            return res.status(400).json({
                success: false,
                message: "Loại tài liệu không hợp lệ"
            });
        }

        // Phải có file hoặc đường dẫn liên kết
        if (!materialUrl) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng tải file hoặc nhập đường dẫn tài liệu"
            });
        }

        // Thêm tài liệu vào khóa học
        course.materials.push({
            title: title.trim(),
            type: materialType,
            url: materialUrl,
            description: description || ""
        });

        await course.save();

        res.status(201).json({
            success: true,
            message: "Thêm tài liệu khóa học thành công",
            data: course.materials[course.materials.length - 1]
        });

    } catch (error) {
        console.error("Add course material error:", error);

        res.status(500).json({
            success: false,
            message: "Lỗi khi thêm tài liệu",
            error: error.message
        });
    }
};


module.exports = {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    updateCourseStatus,
    addCourseMaterial
};