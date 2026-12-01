
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Kiểm tra người dùng đã được xác thực chưa
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Vui lòng đăng nhập trước"
            });
        }

        // Kiểm tra vai trò người dùng
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền truy cập chức năng này"
            });
        }

        next();
    };
};

module.exports = authorizeRoles;
