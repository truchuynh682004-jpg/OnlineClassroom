
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Hàm tạo cấu hình lưu file
const createStorage = (folderName) => {
    const uploadPath = path.join(
        __dirname,
        "..",
        "uploads",
        folderName
    );

    // Tự động tạo thư mục nếu chưa tồn tại
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    return multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, uploadPath);
        },

        filename: (req, file, cb) => {
            const uniqueName =
                Date.now() +
                "-" +
                Math.round(Math.random() * 1E9) +
                path.extname(file.originalname).toLowerCase();

            cb(null, uniqueName);
        }
    });
};

// Các định dạng file được phép tải lên
const allowedExtensions = [
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".ppt",
    ".pptx",
    ".zip",
    ".txt",
    ".png",
    ".jpg",
    ".jpeg"
];

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(ext)) {
        return cb(null, true);
    }

    cb(new Error("Định dạng file không được hỗ trợ"));
};

// Upload bài làm sinh viên
const uploadAssignment = multer({
    storage: createStorage("assignments"),
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    }
});

// Upload tài liệu khóa học
const uploadMaterial = multer({
    storage: createStorage("materials"),
    fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20 MB
    }
});

// Upload ảnh đại diện người dùng
const avatarFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const allowedImageExtensions = [
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    ];

    const ext = path.extname(file.originalname).toLowerCase();

    if (
        allowedMimeTypes.includes(file.mimetype) &&
        allowedImageExtensions.includes(ext)
    ) {
        return cb(null, true);
    }

    cb(new Error("Chỉ được tải ảnh JPG, JPEG, PNG hoặc WEBP"));
};

const uploadAvatar = multer({
    storage: createStorage("avatars"),
    fileFilter: avatarFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    }
});

module.exports = {
    uploadAssignment,
    uploadMaterial,
    uploadAvatar
};
