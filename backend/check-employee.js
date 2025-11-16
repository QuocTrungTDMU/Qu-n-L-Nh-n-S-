import mongoose from "mongoose";
import dotenv from "dotenv";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";
import PhongBan from "./models/PhongBan.js";

// Load env
dotenv.config();

const checkEmployee = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Get employee code from command line
    const employeeCode = process.argv[2] || "MNV1569905940";

    console.log(`\n🔍 Kiểm tra nhân viên: ${employeeCode}\n`);

    // Find employee by code
    const employee = await NhanVien.findOne({ ma_nv: employeeCode })
      .populate("chuc_vu_id")
      .populate("phong_ban_id")
      .lean();

    if (!employee) {
      console.log("❌ Không tìm thấy nhân viên!");
      await mongoose.connection.close();
      return;
    }

    console.log("📋 THÔNG TIN NHÂN VIÊN:");
    console.log("=".repeat(60));
    console.log(`Mã NV: ${employee.ma_nv}`);
    console.log(`Tên NV: ${employee.ten_nv}`);
    console.log(
      `Trạng thái: ${employee.trang_thai === 1 ? "Đang làm việc" : "Nghỉ việc"}`
    );
    console.log("\n🏢 CHỨC VỤ:");
    if (employee.chuc_vu_id) {
      console.log(`   ✅ Có chức vụ`);
      console.log(`   Mã CV: ${employee.chuc_vu_id.ma_chuc_vu}`);
      console.log(`   Tên CV: ${employee.chuc_vu_id.ten_chuc_vu}`);
      console.log(
        `   Lương ngày: ${
          employee.chuc_vu_id.luong_ngay?.toLocaleString("vi-VN") || "CHƯA CÓ"
        } VNĐ`
      );

      if (
        !employee.chuc_vu_id.luong_ngay ||
        employee.chuc_vu_id.luong_ngay === 0
      ) {
        console.log(`   ⚠️  LỖI: Chức vụ chưa có lương ngày!`);
      }
    } else {
      console.log(`   ❌ CHƯA CÓ CHỨC VỤ`);
    }

    console.log("\n🏭 PHÒNG BAN:");
    if (employee.phong_ban_id) {
      console.log(`   ✅ Có phòng ban`);
      console.log(`   Mã PB: ${employee.phong_ban_id.ma_phong_ban}`);
      console.log(`   Tên PB: ${employee.phong_ban_id.ten_phong_ban}`);
    } else {
      console.log(`   ❌ CHƯA CÓ PHÒNG BAN`);
    }

    console.log("\n" + "=".repeat(60));

    // Check if can calculate salary
    let canCalculate = true;
    const errors = [];

    if (!employee.chuc_vu_id) {
      canCalculate = false;
      errors.push("Chưa có chức vụ");
    } else if (
      !employee.chuc_vu_id.luong_ngay ||
      employee.chuc_vu_id.luong_ngay === 0
    ) {
      canCalculate = false;
      errors.push("Chức vụ chưa có lương ngày");
    }

    if (canCalculate) {
      console.log("✅ CÓ THỂ TÍNH LƯƠNG");
      console.log("\n💰 TÍNH THỬ LƯƠNG:");
      const ngayCong = 25;
      const luongThang = ngayCong * employee.chuc_vu_id.luong_ngay;
      console.log(`   Ngày công: ${ngayCong}`);
      console.log(`   Lương tháng: ${luongThang.toLocaleString("vi-VN")} VNĐ`);
    } else {
      console.log("❌ KHÔNG THỂ TÍNH LƯƠNG");
      console.log("\n🔧 CẦN SỬA:");
      errors.forEach((err, i) => {
        console.log(`   ${i + 1}. ${err}`);
      });
    }

    await mongoose.connection.close();
    console.log("\n✅ Đã ngắt kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the script
checkEmployee();
