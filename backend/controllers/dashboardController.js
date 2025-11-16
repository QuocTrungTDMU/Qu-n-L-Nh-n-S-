import NhanVien from "../models/NhanVien.js";
import PhongBan from "../models/PhongBan.js";
import ChucVu from "../models/ChucVu.js";
import TaiKhoan from "../models/TaiKhoan.js";
import Luong from "../models/Luong.js";

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res) => {
  try {
    // Đếm tổng nhân viên
    const tongNV = await NhanVien.countDocuments();

    // Đếm nhân viên nghỉ việc
    const tongNghiViec = await NhanVien.countDocuments({ trang_thai: 0 });

    // Đếm tổng phòng ban
    const tongPB = await PhongBan.countDocuments();

    // Đếm tổng tài khoản
    const tongTK = await TaiKhoan.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        tongNV,
        tongNghiViec,
        tongPB,
        tongTK,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thống kê dashboard",
      error: error.message,
    });
  }
};

// @desc    Get list phong ban for dashboard
// @route   GET /api/dashboard/phongban
// @access  Private
export const getDashboardPhongBan = async (req, res) => {
  try {
    const phongBans = await PhongBan.find()
      .select("ma_phong_ban ten_phong_ban ngay_tao")
      .sort({ _id: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: phongBans.length,
      data: phongBans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách phòng ban",
      error: error.message,
    });
  }
};

// @desc    Get list chuc vu for dashboard
// @route   GET /api/dashboard/chucvu
// @access  Private
export const getDashboardChucVu = async (req, res) => {
  try {
    const chucVus = await ChucVu.find()
      .select("ma_chuc_vu ten_chuc_vu ngay_tao")
      .sort({ _id: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: chucVus.length,
      data: chucVus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách chức vụ",
      error: error.message,
    });
  }
};

// @desc    Get luong thang hien tai for dashboard
// @route   GET /api/dashboard/luong-thang
// @access  Private
export const getDashboardLuongThang = async (req, res) => {
  try {
    // Lấy tháng và năm hiện tại
    const now = new Date();
    const thangHienTai = now.getMonth() + 1; // 0-indexed
    const namHienTai = now.getFullYear();

    // Query: lấy 10 bản ghi lương mới nhất
    let luongThang = [];

    try {
      luongThang = await Luong.find()
        .populate({
          path: "nhan_vien_id",
          select: "ma_nv ten_nv hinh_anh gioi_tinh ngay_sinh trang_thai",
        })
        .select("ma_luong luong_thang ngay_cong khoan_nop thuc_lanh ngay_cham")
        .sort({ ngay_cham: -1 })
        .limit(10)
        .lean();

      console.log(`Found ${luongThang.length} salary records`);
    } catch (queryError) {
      console.error("Query error:", queryError);
      luongThang = [];
    }

    // Format data giống PHP
    const formattedData = luongThang.map((item) => ({
      ma_luong: item.ma_luong || "",
      ma_nv: item.nhan_vien_id?.ma_nv || "",
      hinh_anh: item.nhan_vien_id?.hinh_anh || "default.png",
      ten_nv: item.nhan_vien_id?.ten_nv || "",
      gioi_tinh: item.nhan_vien_id?.gioi_tinh || 1,
      ngay_sinh: item.nhan_vien_id?.ngay_sinh,
      luong_thang: item.luong_thang || 0,
      ngay_cong: item.ngay_cong || 0,
      khoan_nop: item.khoan_nop || 0,
      thuc_lanh: item.thuc_lanh || 0,
      trang_thai: item.nhan_vien_id?.trang_thai || 1,
    }));

    res.status(200).json({
      success: true,
      thang: thangHienTai,
      nam: namHienTai,
      count: formattedData.length,
      data: formattedData,
    });
  } catch (error) {
    console.error("Dashboard luong-thang error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy bảng lương tháng hiện tại",
      error: error.message,
    });
  }
};
