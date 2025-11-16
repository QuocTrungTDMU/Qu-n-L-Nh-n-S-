# HƯỚNG DẪN BÀN GIAO DỰ ÁN QUẢN LÝ NHÂN SỰ

## 📋 MỤC LỤC

1. [Giới thiệu](#giới-thiệu)
2. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
3. [Export Database](#export-database)
4. [Import Database](#import-database)
5. [Cài đặt dự án](#cài-đặt-dự-án)
6. [Chạy ứng dụng](#chạy-ứng-dụng)
7. [Cấu trúc dự án](#cấu-trúc-dự-án)
8. [Thông tin quan trọng](#thông-tin-quan-trọng)

---

## 🎯 GIỚI THIỆU

Hệ thống Quản lý Nhân sự MERN Stack gồm:

- **Backend**: Node.js + Express.js + MongoDB
- **Frontend**: React.js + Vite + AdminLTE
- **Database**: MongoDB

---

## 💻 YÊU CẦU HỆ THỐNG

### Phần mềm cần cài đặt:

- **Node.js**: phiên bản 16.x trở lên
  - Download: https://nodejs.org/
- **MongoDB Community Server**: phiên bản 6.x trở lên
  - Download: https://www.mongodb.com/try/download/community
- **MongoDB Compass** (tùy chọn): GUI để quản lý database
  - Download: https://www.mongodb.com/try/download/compass
- **Git**: để clone source code
  - Download: https://git-scm.com/

---

## 📤 EXPORT DATABASE

### Cách 1: Sử dụng MongoDB Compass (Dễ nhất)

1. **Mở MongoDB Compass**
2. **Kết nối đến database** (mặc định: `mongodb://localhost:27017`)
3. **Chọn database** `quanlynhansu`
4. **Export từng collection:**
   - Click vào collection muốn export
   - Click nút "Export Collection"
   - Chọn định dạng: **JSON**
   - Chọn nơi lưu file
   - Click "Export"
5. **Lặp lại bước 4 cho tất cả collections:**
   - `nhanviens`
   - `phongbans`
   - `chucvus`
   - `taikhoan`
   - `luongs`
   - `trinhdos`
   - `chuyenmons`
   - `bangcaps`
   - `loainhanviens`
   - `congtacs`
   - `nhoms`
   - `chitietnhoms`
   - `khenthuongs`
   - `kyluats`
   - `dantocs`
   - `quoctichs`
   - `tongiaos`
   - `tinhtrànghonnhans`

### Cách 2: Sử dụng mongodump (Command Line)

```bash
# Export toàn bộ database
mongodump --db=quanlynhansu --out=./database-backup

# Export với thông tin kết nối cụ thể
mongodump --uri="mongodb://localhost:27017/quanlynhansu" --out=./database-backup
```

### Cách 3: Export cả Database + Uploads folder

```bash
# Tạo thư mục backup
mkdir database-backup

# Export database
mongodump --db=quanlynhansu --out=./database-backup

# Copy thư mục uploads (chứa ảnh nhân viên)
cp -r backend/uploads ./database-backup/uploads
```

---

## 📥 IMPORT DATABASE

### Cách 1: Sử dụng MongoDB Compass

1. **Mở MongoDB Compass**
2. **Kết nối đến database** (mặc định: `mongodb://localhost:27017`)
3. **Tạo database mới** (nếu chưa có):
   - Click "Create Database"
   - Database Name: `quanlynhansu`
   - Collection Name: `nhanviens`
4. **Import từng collection:**
   - Chọn collection
   - Click "Add Data" → "Import JSON or CSV file"
   - Chọn file JSON đã export
   - Click "Import"
5. **Lặp lại cho tất cả collections**

### Cách 2: Sử dụng mongorestore (Command Line)

```bash
# Import toàn bộ database
mongorestore --db=quanlynhansu ./database-backup/quanlynhansu

# Import với URI cụ thể
mongorestore --uri="mongodb://localhost:27017/quanlynhansu" ./database-backup/quanlynhansu

# Restore và ghi đè dữ liệu cũ
mongorestore --db=quanlynhansu --drop ./database-backup/quanlynhansu
```

### Cách 3: Import từ file JSON riêng lẻ

```bash
# Import từng collection
mongoimport --db=quanlynhansu --collection=nhanviens --file=nhanviens.json --jsonArray
mongoimport --db=quanlynhansu --collection=phongbans --file=phongbans.json --jsonArray
mongoimport --db=quanlynhansu --collection=taikhoan --file=taikhoan.json --jsonArray
# ... tiếp tục cho các collections khác
```

---

## 🚀 CÀI ĐẶT DỰ ÁN

### Bước 1: Giải nén/Clone source code

```bash
# Nếu có Git repository
git clone <repository-url>
cd quanlynhansu-mern

# Hoặc giải nén file zip vào thư mục
```

### Bước 2: Cài đặt Backend

```bash
# Di chuyển vào thư mục backend
cd backend

# Cài đặt dependencies
npm install

# Tạo file .env (nếu chưa có)
# Copy nội dung từ .env.example hoặc tạo mới
```

**File `.env` cần có:**

```env
# Port
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/quanlynhansu

# JWT Secret
JWT_SECRET=your-secret-key-here-change-in-production
JWT_EXPIRE=7d

# Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

# CORS
CLIENT_URL=http://localhost:5173
```

### Bước 3: Cài đặt Frontend

```bash
# Quay lại thư mục gốc
cd ..

# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies
npm install

# Tạo file .env (nếu cần)
```

**File `.env` của Frontend (nếu cần):**

```env
VITE_API_URL=http://localhost:5000/api
```

### Bước 4: Copy thư mục uploads (nếu có)

```bash
# Copy thư mục uploads từ backup vào backend
cp -r database-backup/uploads backend/uploads

# Hoặc trên Windows
xcopy database-backup\uploads backend\uploads /E /I
```

---

## ▶️ CHẠY ỨNG DỤNG

### Khởi động MongoDB

```bash
# Trên Windows (nếu chưa chạy như service)
mongod

# Hoặc kiểm tra MongoDB đã chạy
mongo --eval "db.version()"
```

### Chạy Backend

```bash
# Mở Terminal/CMD, di chuyển vào thư mục backend
cd backend

# Chạy server
npm start

# Hoặc chạy với nodemon (tự động restart khi có thay đổi)
npm run dev
```

Backend sẽ chạy tại: **http://localhost:5000**

### Chạy Frontend

```bash
# Mở Terminal/CMD mới, di chuyển vào thư mục frontend
cd frontend

# Chạy development server
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:5173**

---

## 📁 CẤU TRÚC DỰ ÁN

```
quanlynhansu-mern/
│
├── backend/                    # Backend Node.js + Express
│   ├── config/                 # Cấu hình database, JWT
│   ├── controllers/            # Xử lý logic nghiệp vụ
│   ├── middleware/             # Middleware (auth, upload)
│   ├── models/                 # MongoDB Models
│   ├── routes/                 # API Routes
│   ├── uploads/                # Thư mục lưu ảnh upload
│   ├── utils/                  # Các hàm tiện ích
│   ├── .env                    # Biến môi trường (KHÔNG commit lên Git)
│   ├── package.json            # Dependencies backend
│   └── server.js               # Entry point backend
│
├── frontend/                   # Frontend React + Vite
│   ├── public/                 # Static files
│   ├── src/
│   │   ├── assets/             # Images, styles
│   │   ├── components/         # React components
│   │   ├── context/            # React Context (Auth)
│   │   ├── layouts/            # Layout components
│   │   ├── pages/              # Pages components
│   │   ├── services/           # API services
│   │   ├── utils/              # Utility functions
│   │   ├── App.jsx             # Main App component
│   │   └── main.jsx            # Entry point
│   ├── .env                    # Biến môi trường frontend
│   ├── package.json            # Dependencies frontend
│   └── vite.config.js          # Vite configuration
│
├── database-backup/            # Backup database (tạo thủ công)
│   ├── quanlynhansu/           # MongoDB dump files
│   └── uploads/                # Backup ảnh
│
├── HUONG_DAN_BAN_GIAO.md      # File này
├── README.md                   # Mô tả dự án
└── .gitignore                  # Ignore files
```

---

## ⚠️ THÔNG TIN QUAN TRỌNG

### Tài khoản mặc định

Sau khi import database, có thể đăng nhập bằng:

**Tài khoản Admin:**

- Email: `admin@gmail.com`
- Mật khẩu: `123456`

_(Nên đổi mật khẩu sau khi đăng nhập lần đầu)_

### API Endpoints chính

- **Auth**: `/api/auth/login`, `/api/auth/me`
- **Nhân viên**: `/api/nhanvien`
- **Phòng ban**: `/api/phongban`
- **Chức vụ**: `/api/chucvu`
- **Tài khoản**: `/api/taikhoan`
- **Lương**: `/api/luong`
- **Dashboard**: `/api/dashboard/stats`

### Ports sử dụng

- **Backend**: 5000
- **Frontend**: 5173
- **MongoDB**: 27017

### File quan trọng KHÔNG được xóa

- `backend/.env` - Chứa cấu hình bảo mật
- `backend/uploads/` - Chứa ảnh nhân viên
- `backend/models/` - Database schemas
- `frontend/src/services/api.js` - Cấu hình API

---

## 🔧 XỬ LÝ SỰ CỐ

### Lỗi: "Cannot connect to MongoDB"

**Giải pháp:**

1. Kiểm tra MongoDB đã chạy: `mongod --version`
2. Kiểm tra port 27017 có bị chiếm không
3. Kiểm tra `MONGODB_URI` trong file `.env`
4. Khởi động MongoDB: `net start MongoDB` (Windows)

### Lỗi: "Port 5000 already in use"

**Giải pháp:**

1. Đổi port trong `backend/.env`: `PORT=5001`
2. Hoặc tắt ứng dụng đang dùng port 5000
3. Tìm process: `netstat -ano | findstr :5000` (Windows)
4. Kill process: `taskkill /PID <PID> /F`

### Lỗi: "Module not found"

**Giải pháp:**

```bash
# Xóa node_modules và cài lại
rm -rf node_modules package-lock.json
npm install
```

### Không hiển thị ảnh nhân viên

**Giải pháp:**

1. Kiểm tra thư mục `backend/uploads` có tồn tại
2. Copy ảnh từ backup: `cp -r database-backup/uploads backend/`
3. Kiểm tra quyền truy cập thư mục uploads

### Lỗi CORS

**Giải pháp:**

1. Kiểm tra `CLIENT_URL` trong `backend/.env`
2. Đảm bảo frontend chạy đúng port 5173
3. Restart backend server

---

## 📞 HỖ TRỢ

### Khi gặp vấn đề:

1. **Kiểm tra logs:**

   - Backend: Xem terminal chạy backend
   - Frontend: Xem Browser Console (F12)

2. **Kiểm tra database:**

   - Mở MongoDB Compass
   - Kết nối và xem collections

3. **Các lệnh hữu ích:**

```bash
# Kiểm tra MongoDB
mongo --eval "db.version()"

# Kiểm tra port đang dùng
netstat -ano | findstr :5000
netstat -ano | findstr :5173

# Xem process Node.js
tasklist | findstr node
```
