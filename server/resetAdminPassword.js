
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/User");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function resetAdminPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Đã kết nối MongoDB!");

        const email = process.env.ADMIN_EMAIL || "admin@onlineclassroom.com";

        const admin = await User.findOne({ email });

        if (!admin || admin.role !== "admin") {
            console.log("Không tìm thấy tài khoản Admin!");
            return;
        }

        rl.question("Nhập mật khẩu Admin mới: ", async (password) => {
            if (password.length < 6) {
                console.log("Mật khẩu phải có ít nhất 6 ký tự!");
                rl.close();
                await mongoose.disconnect();
                return;
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            admin.password = hashedPassword;
            await admin.save();

            console.log("Đặt lại mật khẩu Admin thành công!");

            rl.close();
            await mongoose.disconnect();
        });

    } catch (error) {
        console.error("Lỗi:", error);
        rl.close();
        await mongoose.disconnect();
    }
}

resetAdminPassword();
