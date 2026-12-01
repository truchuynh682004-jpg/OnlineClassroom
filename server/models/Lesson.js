
const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
    {
        // Khóa học chứa bài học
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: [true, "Khóa học không được để trống"]
        },

        // Tên chương học
        chapterTitle: {
            type: String,
            required: [true, "Tên chương không được để trống"],
            trim: true,
            maxlength: 150
        },

        // Thứ tự chương
        chapterOrder: {
            type: Number,
            required: true,
            min: 1
        },

        // Tên bài học
        title: {
            type: String,
            required: [true, "Tên bài học không được để trống"],
            trim: true,
            maxlength: 150
        },

        // Nội dung bài học
        content: {
            type: String,
            default: ""
        },

        // Loại nội dung
        type: {
            type: String,
            enum: ["video", "pdf", "reading", "other"],
            default: "reading"
        },

        // Đường dẫn video hoặc tài liệu
        url: {
            type: String,
            default: ""
        },

        // Thứ tự bài học trong chương
        lessonOrder: {
            type: Number,
            required: true,
            min: 1
        },

        // Thời lượng bài học (phút)
        duration: {
            type: Number,
            default: 0,
            min: 0
        },

        // Trạng thái bài học
        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft"
        }
    },
    {
        timestamps: true
    }
);

// Tạo Model Lesson
const Lesson = mongoose.model("Lesson", lessonSchema);

module.exports = Lesson;
