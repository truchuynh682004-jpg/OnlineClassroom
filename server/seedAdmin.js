
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected!");

        const adminEmail = process.env.ADMIN_EMAIL;

        // Kiểm tra tài khoản Admin đã tồn tại
        const existingAdmin = await User.findOne({
            email: adminEmail
        });

        if (existingAdmin) {
            console.log("Admin account already exists!");
            return;
        }

        // Mã hóa mật khẩu Admin
        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        // Tạo tài khoản Admin
        const admin = await User.create({
            fullName: process.env.ADMIN_NAME,
            email: adminEmail,
            password: hashedPassword,
            role: "admin",
            status: "active"
        });

        console.log("--------------------------------");
        console.log("Admin account created successfully!");
        console.log("Name:", admin.fullName);
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);
        console.log("--------------------------------");

    } catch (error) {
        console.error("Error creating Admin:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
