
const express = require("express");

const router = express.Router();

const {
    register,
    login,
    getMe
} = require("../controllers/AuthController");

const { protect } = require("../middleware/authMiddleware");



// API đăng ký tài khoản
router.post("/register", register);

// API đăng nhập
router.post("/login", login);

// API lấy thông tin người dùng hiện tại
router.get("/me", protect, getMe);

module.exports = router;
