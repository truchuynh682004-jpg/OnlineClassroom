
# Online Classroom - Hệ thống lớp học trực tuyến

## 1. Giới thiệu dự án

Online Classroom là hệ thống quản lý lớp học trực tuyến được xây dựng nhằm hỗ trợ hoạt động giảng dạy và học tập giữa Quản trị viên, Giảng viên và Sinh viên.

Hệ thống cho phép giảng viên tạo khóa học, đăng tải tài liệu, giao bài tập và chấm điểm. Sinh viên có thể đăng ký khóa học, truy cập bài học, nộp bài tập và theo dõi kết quả học tập.

## 2. Công nghệ sử dụng

### Frontend
- React.js
- Vite
- Bootstrap
- React Router DOM
- React Hooks
- React Context API

### Backend
- Node.js
- Express.js
- RESTful API
- JWT Authentication
- bcrypt

### Database
- MongoDB
- Mongoose

## 3. Các chức năng chính

### Quản trị viên (Admin)
- Đăng nhập hệ thống.
- Quản lý tài khoản người dùng.
- Thêm, sửa, xóa người dùng.
- Khóa và mở khóa tài khoản.
- Quản lý danh mục khóa học.
- Quản lý hồ sơ cá nhân.
- Cập nhật ảnh đại diện và đổi mật khẩu.

### Giảng viên (Teacher)
- Đăng nhập hệ thống.
- Tạo và quản lý khóa học.
- Quản lý bài học và tài liệu.
- Tạo bài tập.
- Theo dõi sinh viên ghi danh.
- Chấm điểm bài tập.
- Quản lý hồ sơ cá nhân.

### Sinh viên (Student)
- Đăng nhập hệ thống.
- Xem danh sách khóa học.
- Đăng ký tham gia khóa học.
- Truy cập nội dung bài học.
- Xem và tải tài liệu học tập.
- Nộp bài tập.
- Theo dõi điểm số.
- Quản lý hồ sơ cá nhân.

## 4. Cấu trúc dự án

```text
OnlineClassroom/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── app.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## 5. Hướng dẫn cài đặt và chạy dự án

### Yêu cầu môi trường
- Node.js
- npm
- MongoDB Community Server
- Visual Studio Code

### Bước 1: Clone dự án

```bash
git clone <GITHUB_REPOSITORY_URL>
cd OnlineClassroom
```

### Bước 2: Cài đặt Backend

```bash
cd server
npm install
```

Tạo file `.env` trong thư mục `server` và cấu hình các biến môi trường theo dự án.

Ví dụ:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/OnlineClassroom
JWT_SECRET=your_secret_key
```

Lưu ý: Thay các giá trị mẫu bằng cấu hình phù hợp với môi trường chạy thực tế. Không chia sẻ file `.env`.

Khởi chạy Backend:

```bash
npm run dev
```

### Bước 3: Cài đặt Frontend

Mở Terminal mới:

```bash
cd client
npm install
npm run dev
```

### Bước 4: Truy cập hệ thống

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

Lưu ý: MongoDB phải được khởi động trước khi chạy Backend.

## 6. Bảo mật

- Sử dụng JWT để xác thực người dùng.
- Mật khẩu được mã hóa bằng bcrypt.
- Phân quyền theo ba vai trò Admin, Teacher và Student.
- Các thông tin nhạy cảm được lưu trong file `.env`.
- Không đưa `node_modules` và `.env` lên GitHub.

## 7. Tác giả
- Họ và tên: Huỳnh Thị Thanh Trúc
- MSV: 1822040010
- Trường: Đại học công nghệ đồng nai
- Công nghệ: MongoDB, Express.js, React.js, Node.js
## 8. Tài khoản admin, teacher, student
- Tài khoản: admin@onlineclassroom.com
MK: Admin@123456
- Tài Khoản: nguyenvanc@gmail.com
Abc@123
- Tài Khoản: nguyenvanb@gmail.com
Abc@123

