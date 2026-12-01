
const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
    {
        // Tên khóa học
        title: {
            type: String,
            required: [true, "Tên khóa học không được để trống"],
            trim: true,
            maxlength: [150, "Tên khóa học tối đa 150 ký tự"]
        },

        // Mô tả khóa học
        description: {
            type: String,
            required: [true, "Mô tả khóa học không được để trống"]
        },

        // Giảng viên tạo khóa học
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Danh mục khóa học
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null
        },

        // Ảnh đại diện khóa học
        thumbnail: {
            type: String,
            default: ""
        },

        // Cấp độ khóa học
        level: {
            type: String,
            enum: ["beginner", "intermediate", "advanced"],
            default: "beginner"
        },

        // Trạng thái khóa học
        status: {
            type: String,
            enum: ["draft", "published", "archived"],
            default: "draft"
        },

        // Số lượng sinh viên tối đa
        maxStudents: {
            type: Number,
            default: 0,
            min: 0
        },

        // Tài liệu và nội dung bài học
        materials: [
            {
                title: {
                    type: String,
                    required: true,
                    trim: true
                },

                type: {
                    type: String,
                    enum: ["pdf", "video", "reading", "other"],
                    required: true
                },

                url: {
                    type: String,
                    default: ""
                },

                description: {
                    type: String,
                    default: ""
                },

                createdAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

// Tạo Model Course
const Course = mongoose.model("Course", courseSchema);

module.exports = Course;
