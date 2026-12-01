
const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
    {
        // Tiêu đề bài tập
        title: {
            type: String,
            required: [true, "Tiêu đề bài tập không được để trống"],
            trim: true,
            maxlength: [150, "Tiêu đề tối đa 150 ký tự"]
        },

        // Mô tả yêu cầu bài tập
        description: {
            type: String,
            required: [true, "Mô tả bài tập không được để trống"]
        },

        // Khóa học chứa bài tập
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: [true, "Khóa học không được để trống"]
        },

        // Giảng viên tạo bài tập
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Giảng viên không được để trống"]
        },

        // Ngày giao bài tập
        assignedAt: {
            type: Date,
            default: Date.now
        },

        // Hạn nộp bài
        dueDate: {
            type: Date,
            required: [true, "Hạn nộp bài không được để trống"]
        },

        // Điểm tối đa
        maxScore: {
            type: Number,
            default: 10,
            min: [0, "Điểm tối đa không được nhỏ hơn 0"],
            max: [100, "Điểm tối đa không được lớn hơn 100"]
        },

        // Hình thức nộp bài được chấp nhận
        submissionTypes: {
            type: [{
                type: String,
                enum: ["text", "file"]
            }],
            default: ["text", "file"],
            validate: {
                validator: function(value) {
                    return value.length > 0;
                },
                message: "Phải có ít nhất một hình thức nộp bài"
            }
        },

        // Tệp đính kèm hướng dẫn bài tập
        attachments: [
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
                }
            }
        ],

        // Trạng thái bài tập
        status: {
            type: String,
            enum: ["draft", "published", "closed"],
            default: "draft"
        }
    },
    {
        timestamps: true
    }
);

// Tạo Model Assignment
const Assignment = mongoose.model(
    "Assignment",
    assignmentSchema
);

module.exports = Assignment;
