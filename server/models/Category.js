
const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        // Tên danh mục
        name: {
            type: String,
            required: [true, "Tên danh mục không được để trống"],
            trim: true,
            maxlength: [100, "Tên danh mục tối đa 100 ký tự"]
        },

        // Mã danh mục
        code: {
            type: String,
            required: [true, "Mã danh mục không được để trống"],
            unique: true,
            uppercase: true,
            trim: true,
            maxlength: [20, "Mã danh mục tối đa 20 ký tự"]
        },

        // Mô tả danh mục
        description: {
            type: String,
            default: ""
        },

        // Hình ảnh đại diện
        image: {
            type: String,
            default: ""
        },

        // Trạng thái danh mục
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

// Tạo Model Category
const Category = mongoose.model(
    "Category",
    categorySchema
);

module.exports = Category;
