# Frontend - Hệ thống Quản Lý Nhân Sự

Frontend được xây dựng bằng React + Vite với giao diện AdminLTE.

## 📦 Công nghệ sử dụng

- **React 19** - UI Library
- **Vite** - Build tool & Dev server
- **React Router v6** - Routing
- **Axios** - HTTP client
- **AdminLTE 3** - Admin template
- **Bootstrap 5** - UI framework
- **FontAwesome** - Icons

## 📁 Cấu trúc thư mục

```
src/
├── components/       # Các component tái sử dụng
│   └── ProtectedRoute.jsx
├── context/          # React Context (AuthContext)
│   └── AuthContext.jsx
├── layouts/          # Layout components
│   ├── Header.jsx
│   ├── Sidebar.jsx
│   ├── Footer.jsx
│   └── MainLayout.jsx
├── pages/            # Các trang
│   ├── Login.jsx
│   └── Dashboard.jsx
├── services/         # API services
│   ├── api.js
│   └── authService.js
├── utils/            # Utility functions
├── App.jsx           # Root component với routing
└── main.jsx          # Entry point
```

## 🚀 Cài đặt và chạy

### Cài đặt dependencies

```bash
npm install
```

### Chạy development server

```bash
npm run dev
```

Server sẽ chạy tại: `http://localhost:5173`

### Build cho production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## 🔐 Authentication Flow

1. User đăng nhập tại `/login`
2. AuthService gọi API `/api/auth/login`
3. Nhận JWT token và lưu vào localStorage
4. AuthContext quản lý state user
5. ProtectedRoute bảo vệ các route cần đăng nhập
6. Axios interceptor tự động thêm token vào header

## 🎨 AdminLTE Integration

- **Layout**: Sidebar + Header + Footer + Content
- **Theme**: AdminLTE dark sidebar theme
- **Components**: Sử dụng AdminLTE CSS classes
- **Icons**: FontAwesome 6

## 📡 API Integration

Base URL: `http://localhost:5000/api`

Tất cả requests đều tự động thêm Authorization header nếu đã đăng nhập.

## 📝 Các trang đã tạo

- ✅ **Login** - Đăng nhập
- ✅ **Dashboard** - Trang chủ
- 🚧 **Nhân viên** - Danh sách, thêm, sửa, xóa
- 🚧 **Lương** - Tính lương, xuất Excel
- 🚧 **Danh mục** - Phòng ban, Chức vụ, Bằng cấp...
- 🚧 **Tài khoản** - Quản lý user (admin only)

## 🔧 Environment Variables

Tạo file `.env`:

```
VITE_API_URL=http://localhost:5000/api
```

## 📌 TODO

- [ ] Tạo trang Nhân viên (CRUD)
- [ ] Tạo trang Lương
- [ ] Tạo các trang Danh mục
- [ ] Upload ảnh nhân viên
- [ ] Export Excel
- [ ] Tìm kiếm, phân trang
- [ ] Responsive design
