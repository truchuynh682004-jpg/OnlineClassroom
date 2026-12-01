
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        // Họ và tên người dùng
        fullName: {
            type: String,
            required: [true, "Họ và tên không được để trống"],
            trim: true,
            maxlength: [100, "Họ tên không được vượt quá 100 ký tự"]
        },

        // Email đăng nhập
        email: {
            type: String,
            required: [true, "Email không được để trống"],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\S+@\S+\.\S+$/,
                "Email không hợp lệ"
            ]
        },

        // Mật khẩu đã được mã hóa
        password: {
            type: String,
            required: [true, "Mật khẩu không được để trống"],
            minlength: [6, "Mật khẩu phải có ít nhất 6 ký tự"],
            select: false
        },

        // Vai trò người dùng
        role: {
            type: String,
            enum: ["admin", "teacher", "student"],
            default: "student",
            required: true
        },

        // Trạng thái tài khoản
        status: {
            type: String,
            enum: ["active", "locked"],
            default: "active"
        },

        // Ảnh đại diện
        avatar: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
