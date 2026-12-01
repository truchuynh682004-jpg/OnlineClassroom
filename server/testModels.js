
const mongoose = require("mongoose");

// Import tất cả Models
const User = require("./models/User");
const Course = require("./models/Course");
const Enrollment = require("./models/Enrollment");
const Assignment = require("./models/Assignment");
const Submission = require("./models/Submission");
const Category = require("./models/Category");

// Danh sách Models cần kiểm tra
const models = [
    User,
    Course,
    Enrollment,
    Assignment,
    Submission,
    Category
];

console.log("=================================");
console.log("ONLINE CLASSROOM - MODEL TEST");
console.log("=================================");

models.forEach((Model) => {
    console.log(
        `${Model.modelName}: Loaded successfully`
    );
});

console.log("=================================");
console.log("Total Models:", models.length);
console.log("All Models loaded successfully!");
console.log("=================================");
