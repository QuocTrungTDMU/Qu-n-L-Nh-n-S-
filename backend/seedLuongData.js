import mongoose from "mongoose";
import dotenv from "dotenv";
import Luong from "./models/luongModel.js";
import NhanVien from "./models/NhanVien.js";
import TaiKhoan from "./models/TaiKhoan.js";

dotenv.config();

const seedLuongData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Xóa dữ liệu cũ
    await Luong.deleteMany({});
    console.log("🗑️  Đã xóa dữ liệu lương cũ");

    // Lấy danh sách nhân viên và admin user
    const nhanViens = await NhanVien.find().limit(10);
    const adminUser = await TaiKhoan.findOne({ ten_dang_nhap: "admin" });

    if (nhanViens.length === 0) {
      console.log(
        "❌ Không có nhân viên nào trong database. Chạy seed nhân viên trước!"
      );
      process.exit(1);
    }

    console.log(`📊 Tìm thấy ${nhanViens.length} nhân viên`);

    // Tạo dữ liệu lương mẫu (3 tháng gần nhất)
    const luongData = [];
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // 1-12
    const currentYear = currentDate.getFullYear();

    // Tạo lương cho 3 tháng gần nhất
    for (let i = 0; i < 3; i++) {
      let month = currentMonth - i;
      let year = currentYear;

      if (month <= 0) {
        month += 12;
        year -= 1;
      }

      // Tạo lương cho từng nhân viên
      nhanViens.forEach((nv, index) => {
        // Lấy lương ngày từ chức vụ
        const luongNgay = nv.chuc_vu_id?.luong_ngay || 200000;

        // Random số ngày công từ 20-26 ngày
        const ngayCong = Math.floor(Math.random() * 7) + 20;

        // Tính lương tháng (có OT nếu > 25 ngày)
        let luongThang;
        if (ngayCong <= 25) {
          luongThang = ngayCong * luongNgay;
        } else {
          luongThang = (25 + (ngayCong - 25) * 2) * luongNgay;
        }

        // Phụ cấp random 0-1000k
        const phuCap = Math.floor(Math.random() * 5) * 200000;

        // Tính bảo hiểm 10.5%
        const khoanNop = Math.round(luongThang * 0.105);

        // Tạm ứng random 0 - 1/3 lương tháng
        const tamUng = Math.floor(Math.random() * (luongThang / 3));

        // Thực lãnh
        const thucLanh = luongThang + phuCap - khoanNop - tamUng;

        // Ngày chấm (ngày cuối tháng)
        const ngayCham = new Date(year, month - 1, 28);

        luongData.push({
          nhan_vien_id: nv._id,
          ma_luong: `L${year}${month.toString().padStart(2, "0")}${(index + 1)
            .toString()
            .padStart(3, "0")}`,
          luong_ngay: luongNgay,
          ngay_cong: ngayCong,
          luong_thang: luongThang,
          phu_cap: phuCap,
          khoan_nop: khoanNop,
          tam_ung: tamUng,
          thuc_lanh: thucLanh,
          ngay_cham: ngayCham,
          thang: month,
          nam: year,
          ghi_chu: `Lương tháng ${month}/${year}`,
          nguoi_tao_id: adminUser?._id,
        });
      });
    }

    // Insert vào database
    const result = await Luong.insertMany(luongData);
    console.log(`✅ Đã tạo ${result.length} bản ghi lương`);

    // Hiển thị một số thống kê
    const stats = await Luong.aggregate([
      {
        $group: {
          _id: { thang: "$thang", nam: "$nam" },
          count: { $sum: 1 },
          tongLuong: { $sum: "$thuc_lanh" },
        },
      },
      { $sort: { "_id.nam": -1, "_id.thang": -1 } },
    ]);

    console.log("\n📊 Thống kê lương theo tháng:");
    stats.forEach((s) => {
      console.log(
        `   Tháng ${s._id.thang}/${s._id.nam}: ${
          s.count
        } bản ghi - Tổng: ${s.tongLuong.toLocaleString("vi-VN")} đ`
      );
    });

    console.log("\n✅ Seed lương data thành công!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

seedLuongData();
