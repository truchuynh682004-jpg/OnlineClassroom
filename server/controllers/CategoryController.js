
const Category = require("../models/Category");
const Course = require("../models/Course");

// Thêm danh mục khóa học
const createCategory = async (req, res) => {
    try {
        const { name, code, description, image } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: "Tên danh mục và mã danh mục không được để trống"
            });
        }

        // Kiểm tra mã danh mục đã tồn tại
        const existingCategory = await Category.findOne({
            code: code.trim().toUpperCase()
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Mã danh mục đã tồn tại"
            });
        }

        // Tạo danh mục mới
        const category = await Category.create({
            name,
            code,
            description,
            image
        });

        return res.status(201).json({
            success: true,
            message: "Thêm danh mục thành công",
            data: category
        });

    } catch (error) {
        console.error("Create category error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Mã danh mục đã tồn tại"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi thêm danh mục"
        });
    }
};


const getAllCategories = async (req, res) => {
    try {
        // Admin xem tất cả danh mục
        // Teacher chỉ xem danh mục đang hoạt động
        const filter = {};

        if (req.user.role === "teacher") {
            filter.status = "active";
        }

        const categories = await Category.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách danh mục thành công",
            total: categories.length,
            data: categories
        });

    } catch (error) {
        console.error("Get categories error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy danh sách danh mục"
        });
    }
};


const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy danh mục"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin danh mục thành công",
            data: category
        });

    } catch (error) {
        console.error("Get category by ID error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "ID danh mục không hợp lệ"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy thông tin danh mục"
        });
    }
};


const updateCategory = async (req, res) => {
    try {
        const { name, code, description, image, status } = req.body;

        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy danh mục"
            });
        }

        // Cập nhật các trường được gửi lên
if (name !== undefined) {
    category.name = name.trim();
}

if (code !== undefined) {
    category.code = code.trim().toUpperCase();
}

if (description !== undefined) {
    category.description = description;
}

if (image !== undefined) {
    category.image = image;
}

if (status !== undefined) {
    category.status = status;
}

        await category.save();

        return res.status(200).json({
            success: true,
            message: "Cập nhật danh mục thành công",
            data: category
        });

    } catch (error) {
        console.error("Update category error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Mã danh mục đã tồn tại"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "ID danh mục không hợp lệ"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật danh mục"
        });
    }
};


const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy danh mục"
            });
        }

        // Kiểm tra khóa học đang sử dụng danh mục
        const relatedCourses = await Course.find({
            category: category._id
        }).select("title");

        if (relatedCourses.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Không thể xóa danh mục vì đang được sử dụng bởi khóa học",
                relatedCourses: relatedCourses.map(course => ({
                    id: course._id,
                    title: course.title
                }))
            });
        }

        // Chỉ xóa khi không có khóa học liên quan
        await Category.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Xóa danh mục thành công",
            data: {
                id: category._id,
                name: category.name,
                code: category.code
            }
        });

    } catch (error) {
        console.error("Delete category error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "ID danh mục không hợp lệ"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi xóa danh mục"
        });
    }
};


module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};