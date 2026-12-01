
const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
    {
        // Sinh viên thực hiện bài nộp
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Sinh viên không được để trống"]
        },

        // Bài tập được nộp
        assignment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assignment",
            required: [true, "Bài tập không được để trống"]
        },

        // Nội dung bài làm dạng văn bản
        content: {
            type: String,
            default: ""
        },

        // Danh sách file bài làm
        files: [
            {
                fileName: {
                    type: String,
                    required: true
                },

                fileUrl: {
                    type: String,
                    required: true
                },

                fileType: {
                    type: String,
                    default: ""
                },

                fileSize: {
                    type: Number,
                    default: 0
                }
            }
        ],

        // Thời gian nộp bài
        submittedAt: {
            type: Date,
            default: Date.now
        },

        // Bài nộp có trễ hạn hay không
        isLate: {
            type: Boolean,
            default: false
        },

        // Trạng thái bài nộp
        status: {
            type: String,
            enum: ["submitted", "graded", "returned"],
            default: "submitted"
        },

        // Điểm số giảng viên chấm
        score: {
            type: Number,
            default: null,
            min: [0, "Điểm không được nhỏ hơn 0"]
        },

        // Nhận xét của giảng viên
        feedback: {
            type: String,
            default: ""
        },

        // Giảng viên chấm bài
        gradedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        // Thời gian chấm điểm
        gradedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Một sinh viên chỉ có một bản ghi Submission
// cho mỗi bài tập. Khi nộp lại, cập nhật bản ghi cũ.
submissionSchema.index(
    { student: 1, assignment: 1 },
    { unique: true }
);

// Tạo Model Submission
const Submission = mongoose.model(
    "Submission",
    submissionSchema
);

module.exports = Submission;
