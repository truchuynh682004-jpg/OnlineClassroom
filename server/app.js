
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const courseRoutes = require("./routes/courseRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const lessonRoutes = require("./routes/lessonRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));






// Authentication Routes
app.use("/api/auth", authRoutes);
// User Management Routes
app.use("/api/users", userRoutes);
// Category Management Routes
app.use("/api/categories", categoryRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes);
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);
app.use("/api/lessons", lessonRoutes);

// API trang chủ
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Online Classroom API is running!"
    });
});

// API kiểm tra Backend
app.get("/api/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Express.js Backend is working!"
    });
});

// Khởi động Server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Cannot start server:", error.message);
        process.exit(1);
    }
};

startServer();
