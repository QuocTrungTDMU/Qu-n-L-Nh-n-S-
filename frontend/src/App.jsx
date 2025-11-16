import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import DanhSachNhanVien from './pages/DanhSachNhanVien'
import ThongTinNhanVien from './pages/ThongTinNhanVien'
import SuaNhanVien from './pages/SuaNhanVien'
import DanhSachTaiKhoan from './pages/DanhSachTaiKhoan'
import ThongTinTaiKhoan from './pages/ThongTinTaiKhoan'
import SuaTaiKhoan from './pages/SuaTaiKhoan'
import PhongBan from './pages/PhongBan'
import SuaPhongBan from './pages/SuaPhongBan'
import ChucVu from './pages/ChucVu'
import SuaChucVu from './pages/SuaChucVu'
import TrinhDo from './pages/TrinhDo'
import SuaTrinhDo from './pages/SuaTrinhDo'
import ChuyenMon from './pages/ChuyenMon'
import SuaChuyenMon from './pages/SuaChuyenMon'
import BangCap from './pages/BangCap'
import SuaBangCap from './pages/SuaBangCap'
import LoaiNhanVien from './pages/LoaiNhanVien'
import SuaLoaiNhanVien from './pages/SuaLoaiNhanVien'
import ThemNhanVien from './pages/ThemNhanVien'
import TinhLuong from './pages/TinhLuong'
import BangLuong from './pages/BangLuong'
import ChiTietLuong from './pages/ChiTietLuong'
import TaoCongTac from './pages/TaoCongTac'
import DanhSachCongTac from './pages/DanhSachCongTac'
import TaoNhom from './pages/TaoNhom'
import DanhSachNhom from './pages/DanhSachNhom'
import ChiTietNhom from './pages/ChiTietNhom'
import KhenThuong from './pages/KhenThuong'
import KyLuat from './pages/KyLuat'
import ProfileTaiKhoan from './pages/ProfileTaiKhoan'
import TaoTaiKhoan from './pages/TaoTaiKhoan'
import DoiMatKhau from './pages/DoiMatKhau'
import DanhSachNhanVienReadOnly from './pages/DanhSachNhanVienReadOnly'
import DanhSachTaiKhoanReadOnly from './pages/DanhSachTaiKhoanReadOnly'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      {/* Public route */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" /> : <Login />}
      />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="tong-quan/nhan-vien" element={<DanhSachNhanVienReadOnly />} />
        <Route path="tong-quan/tai-khoan" element={<DanhSachTaiKhoanReadOnly />} />
        <Route path="nhan-vien" element={<DanhSachNhanVien />} />
        <Route path="nhan-vien/them" element={<ThemNhanVien />} />
        <Route path="nhan-vien/:id" element={<ThongTinNhanVien />} />
        <Route path="nhan-vien/sua/:id" element={<SuaNhanVien />} />
        <Route path="tai-khoan" element={<DanhSachTaiKhoan />} />
        <Route path="tai-khoan/:id" element={<ThongTinTaiKhoan />} />
        <Route path="tai-khoan/sua/:id" element={<SuaTaiKhoan />} />
        <Route path="phong-ban" element={<PhongBan />} />
        <Route path="phong-ban/sua/:id" element={<SuaPhongBan />} />
        <Route path="chuc-vu" element={<ChucVu />} />
        <Route path="chuc-vu/sua/:id" element={<SuaChucVu />} />
        <Route path="trinh-do" element={<TrinhDo />} />
        <Route path="trinh-do/sua/:id" element={<SuaTrinhDo />} />
        <Route path="chuyen-mon" element={<ChuyenMon />} />
        <Route path="chuyen-mon/sua/:id" element={<SuaChuyenMon />} />
        <Route path="bang-cap" element={<BangCap />} />
        <Route path="bang-cap/sua/:id" element={<SuaBangCap />} />
        <Route path="loai-nhan-vien" element={<LoaiNhanVien />} />
        <Route path="loai-nhan-vien/sua/:id" element={<SuaLoaiNhanVien />} />
        <Route path="tinh-luong" element={<TinhLuong />} />
        <Route path="bang-luong" element={<BangLuong />} />
        <Route path="chi-tiet-luong/:id" element={<ChiTietLuong />} />
        <Route path="cong-tac" element={<TaoCongTac />} />
        <Route path="danh-sach-cong-tac" element={<DanhSachCongTac />} />
        <Route path="tao-nhom" element={<TaoNhom />} />
        <Route path="danh-sach-nhom" element={<DanhSachNhom />} />
        <Route path="chi-tiet-nhom/:id" element={<ChiTietNhom />} />
        <Route path="khen-thuong" element={<KhenThuong />} />
        <Route path="ky-luat" element={<KyLuat />} />
        <Route path="tai-khoan/thong-tin" element={<ProfileTaiKhoan />} />
        <Route path="tai-khoan/tao-moi" element={<TaoTaiKhoan />} />
        <Route path="tai-khoan/danh-sach" element={<DanhSachTaiKhoan />} />
        <Route path="tai-khoan/doi-mat-khau" element={<DoiMatKhau />} />
        {/* Thêm các route khác ở đây */}
      </Route>

      {/* Redirect any unknown route to home */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

export default App
