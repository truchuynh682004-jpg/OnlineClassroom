
const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema(
    {
        // Sinh viên ghi danh
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Sinh viên không được để trống"]
        },

        // Khóa học được ghi danh
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: [true, "Khóa học không được để trống"]
        },

        // Ngày ghi danh
        enrolledAt: {
            type: Date,
            default: Date.now
        },

        // Trạng thái ghi danh
        status: {
            type: String,
            enum: ["active", "completed", "cancelled"],
            default: "active"
        },

        // Tiến độ hoàn thành khóa học (%)
        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },

        // Danh sách bài học đã hoàn thành
        completedLessons: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Lesson"
            }
        ],

        // Ngày hoàn thành khóa học
        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Một sinh viên chỉ được ghi danh một lần
// vào cùng một khóa học
enrollmentSchema.index(
    { student: 1, course: 1 },
    { unique: true }
);

// Tạo Model Enrollment
const Enrollment = mongoose.model(
    "Enrollment",
    enrollmentSchema
);

module.exports = Enrollment;
