
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
const bcrypt = require("bcrypt");

// Lấy danh sách người dùng
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách người dùng thành công",
            total: users.length,
            data: users
        });

    } catch (error) {
        console.error("Get all users error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy danh sách người dùng"
        });
    }
};

// Lấy chi tiết người dùng theo ID
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy người dùng"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin người dùng thành công",
            data: user
        });

    } catch (error) {
        console.error("Get user by ID error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "ID người dùng không hợp lệ"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy thông tin người dùng"
        });
    }
};


const updateUser = async (req, res) => {
    try {
        const { fullName, email, role, avatar } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy người dùng"
            });
        }

        // Cập nhật các trường được gửi lên
        if (fullName !== undefined) user.fullName = fullName;
        if (email !== undefined) user.email = email;
        if (avatar !== undefined) user.avatar = avatar;

        // Không cho phép tự thay đổi quyền của chính Admin
        if (role !== undefined) {
            if (user._id.equals(req.user._id)) {
                return res.status(403).json({
                    success: false,
                    message: "Không thể tự thay đổi quyền của chính mình"
                });
            }

            if (!["admin", "teacher", "student"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Vai trò không hợp lệ"
                });
            }

            user.role = role;
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Cập nhật người dùng thành công",
            data: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                status: user.status,
                avatar: user.avatar
            }
        });

    } catch (error) {
        console.error("Update user error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email đã được sử dụng"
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
                message: "ID người dùng không hợp lệ"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật người dùng"
        });
    }
};


const updateUserStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["active", "locked"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái không hợp lệ"
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy người dùng"
            });
        }

        // Không cho Admin khóa chính tài khoản của mình
        if (user._id.equals(req.user._id)) {
            return res.status(403).json({
                success: false,
                message: "Không thể thay đổi trạng thái tài khoản của chính mình"
            });
        }

        user.status = status;

        await user.save();

        return res.status(200).json({
            success: true,
            message: status === "locked"
                ? "Khóa tài khoản thành công"
                : "Mở khóa tài khoản thành công",
            data: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                status: user.status
            }
        });

    } catch (error) {
        console.error("Update user status error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật trạng thái"
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy tài khoản."
            });
        }

        // Không cho phép xóa tài khoản Admin
        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Không thể xóa tài khoản Quản trị viên."
            });
        }

        // Không cho phép tự xóa tài khoản đang đăng nhập
        if (req.user._id.toString() === user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Bạn không thể tự xóa tài khoản của mình."
            });
        }

        let relatedData = {};

        if (user.role === "teacher") {
            const courses = await Course.countDocuments({
                teacher: user._id
            });

            const assignments = await Assignment.countDocuments({
                teacher: user._id
            });

            const gradedSubmissions = await Submission.countDocuments({
                gradedBy: user._id
            });

            relatedData = {
                courses,
                assignments,
                gradedSubmissions
            };

            if (courses > 0 || assignments > 0 || gradedSubmissions > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Không thể xóa giảng viên vì vẫn còn dữ liệu liên quan.",
                    relatedData
                });
            }
        }

        if (user.role === "student") {
            const enrollments = await Enrollment.countDocuments({
                student: user._id
            });

            const submissions = await Submission.countDocuments({
                student: user._id
            });

            relatedData = {
                enrollments,
                submissions
            };

            if (enrollments > 0 || submissions > 0) {
                return res.status(409).json({
                    success: false,
                    message: "Không thể xóa học viên vì vẫn còn dữ liệu học tập.",
                    relatedData
                });
            }
        }

        await User.findByIdAndDelete(user._id);

        return res.status(200).json({
            success: true,
            message: "Xóa tài khoản thành công."
        });

    } catch (error) {
        console.error("Delete user error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi xóa tài khoản."
        });
    }
};
// Admin tạo tài khoản Teacher / Student
const createUser = async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        // 1. Kiểm tra thông tin bắt buộc
        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        // 2. Kiểm tra họ tên
        if (typeof fullName !== "string" || !fullName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Họ tên không hợp lệ"
            });
        }

        // 3. Chỉ cho phép tạo Teacher và Student
        if (!["teacher", "student"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Chỉ được tạo tài khoản Teacher hoặc Student"
            });
        }

        // 4. Kiểm tra mật khẩu
        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải có ít nhất 6 ký tự"
            });
        }

        // 5. Chuẩn hóa email
        const normalizedEmail = email.toLowerCase().trim();

        // 6. Kiểm tra email tồn tại
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email đã được sử dụng"
            });
        }

        // 7. Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(password, 10);

        // 8. Tạo tài khoản
        const newUser = await User.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: role,
            status: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Tạo tài khoản thành công",
            data: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                role: newUser.role,
                status: newUser.status
            }
        });

    } catch (error) {
        console.error("Create user error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email đã được sử dụng"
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
            message: "Lỗi máy chủ khi tạo tài khoản"
        });
    }
};
// Cập nhật ảnh đại diện của tài khoản đang đăng nhập
const updateMyAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng chọn ảnh đại diện"
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy tài khoản"
            });
        }

        user.avatar = `/uploads/avatars/${req.file.filename}`;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Cập nhật ảnh đại diện thành công",
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                avatar: user.avatar
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi cập nhật ảnh đại diện",
            error: error.message
        });
    }
};


// Đổi mật khẩu của tài khoản đang đăng nhập
const changeMyPassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu mới phải có ít nhất 6 ký tự"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu xác nhận không khớp"
            });
        }

        const user = await User.findById(req.user._id).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy tài khoản"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu hiện tại không chính xác"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({
            success: true,
            message: "Đổi mật khẩu thành công"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi đổi mật khẩu",
            error: error.message
        });
    }
};

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    updateUserStatus,
    deleteUser,
    updateMyAvatar,
changeMyPassword
};