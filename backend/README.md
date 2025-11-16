# Backend - Quản Lý Nhân Sự API

Backend API cho hệ thống quản lý nhân sự, xây dựng bằng Node.js + Express + MongoDB.

## 🚀 Cài đặt

### 1. Cài dependencies

```bash
npm install
```

### 2. Cấu hình môi trường

Tạo file `.env` với nội dung:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/quanly_nhansu
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
```

### 3. Khởi động MongoDB

Đảm bảo MongoDB đang chạy trên máy local hoặc có connection string đúng.

### 4. Chạy server

```bash
# Development
npm run dev

# Production
npm start
```

Server sẽ chạy tại: **http://localhost:5000**

## 📋 API Endpoints

### Authentication

- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại (Protected)
- `PUT /api/auth/change-password` - Đổi mật khẩu (Protected)

### Nhân viên (Coming soon)

- `GET /api/nhanvien` - Danh sách nhân viên
- `POST /api/nhanvien` - Thêm nhân viên
- `PUT /api/nhanvien/:id` - Cập nhật nhân viên
- `DELETE /api/nhanvien/:id` - Xóa nhân viên

## 🗂️ Cấu trúc thư mục

```
backend/
├── config/          # Cấu hình (DB, JWT)
├── models/          # Mongoose models
├── controllers/     # Controllers
├── routes/          # API routes
├── middleware/      # Middleware (auth, upload, error)
├── utils/           # Utilities
├── uploads/         # Uploaded files
└── server.js        # Entry point
```

## 🔐 Authentication

API sử dụng JWT (JSON Web Token) để xác thực.

### Login Request

```json
POST /api/auth/login
{
  "email": "admin@gmail.com",
  "mat_khau": "123"
}
```

### Login Response

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "ho": "Account",
    "ten": "Admin",
    "email": "admin@gmail.com",
    "quyen": 1,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Protected Routes

Thêm token vào header:

```
Authorization: Bearer <token>
```

## 📦 Models

- **TaiKhoan** - Tài khoản
- **NhanVien** - Nhân viên
- **Luong** - Lương
- **PhongBan** - Phòng ban
- **ChucVu** - Chức vụ
- **BangCap**, **TrinhDo**, **ChuyenMon** - Danh mục
- ...và nhiều models khác

## 🛠️ Technologies

- **Node.js** v18+
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - CORS middleware
- **multer** - File upload
- **exceljs** - Excel export

## 📝 Ghi chú

- Password được hash bằng bcrypt trước khi lưu DB
- Tất cả API response đều có format: `{ success: boolean, data/message: ... }`
- Error handling tập trung tại middleware
