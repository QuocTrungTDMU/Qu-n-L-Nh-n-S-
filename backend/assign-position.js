import mongoose from "mongoose";
import dotenv from "dotenv";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";
import PhongBan from "./models/PhongBan.js";

// Load env
dotenv.config();

const assignPosition = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const employeeCode = process.argv[2];

    if (!employeeCode) {
      console.log("❌ Vui lòng nhập mã nhân viên!");
      console.log("   Cách dùng: node assign-position.js <MA_NV>");
      console.log("   Ví dụ: node assign-position.js MNV1569905940");
      await mongoose.connection.close();
      return;
    }

    // Find employee
    const employee = await NhanVien.findOne({ ma_nv: employeeCode });

    if (!employee) {
      console.log(`❌ Không tìm thấy nhân viên: ${employeeCode}`);
      await mongoose.connection.close();
      return;
    }

    console.log(`\n👤 Nhân viên: ${employee.ten_nv} (${employee.ma_nv})`);

    // Get all positions
    const positions = await ChucVu.find()
      .select("ma_chuc_vu ten_chuc_vu luong_ngay")
      .sort({ luong_ngay: 1 });

    if (positions.length === 0) {
      console.log("❌ Không có chức vụ nào trong hệ thống!");
      await mongoose.connection.close();
      return;
    }

    console.log("\n📋 DANH SÁCH CHỨC VỤ:");
    console.log("=".repeat(60));
    positions.forEach((pos, index) => {
      console.log(`${index + 1}. ${pos.ma_chuc_vu} - ${pos.ten_chuc_vu}`);
      console.log(
        `   Lương ngày: ${pos.luong_ngay.toLocaleString("vi-VN")} VNĐ`
      );
    });
    console.log("=".repeat(60));

    // Get all departments
    const departments = await PhongBan.find()
      .select("ma_phong_ban ten_phong_ban")
      .sort({ ma_phong_ban: 1 });

    if (departments.length > 0) {
      console.log("\n🏭 DANH SÁCH PHÒNG BAN:");
      console.log("=".repeat(60));
      departments.forEach((dept, index) => {
        console.log(
          `${index + 1}. ${dept.ma_phong_ban} - ${dept.ten_phong_ban}`
        );
      });
      console.log("=".repeat(60));
    }

    // Auto assign default position (first one)
    const defaultPosition = positions[0];
    const defaultDepartment = departments[0];

    console.log("\n🔧 GÁN CHỨC VỤ MẶC ĐỊNH:");
    console.log(`   Chức vụ: ${defaultPosition.ten_chuc_vu}`);
    if (defaultDepartment) {
      console.log(`   Phòng ban: ${defaultDepartment.ten_phong_ban}`);
    }

    // Update employee
    employee.chuc_vu_id = defaultPosition._id;
    if (defaultDepartment) {
      employee.phong_ban_id = defaultDepartment._id;
    }
    await employee.save();

    console.log("\n✅ CẬP NHẬT THÀNH CÔNG!");

    // Verify
    const updatedEmployee = await NhanVien.findById(employee._id)
      .populate("chuc_vu_id")
      .populate("phong_ban_id");

    console.log("\n📊 THÔNG TIN SAU KHI CẬP NHẬT:");
    console.log(
      `   Chức vụ: ${updatedEmployee.chuc_vu_id?.ten_chuc_vu || "N/A"}`
    );
    console.log(
      `   Lương ngày: ${
        updatedEmployee.chuc_vu_id?.luong_ngay?.toLocaleString("vi-VN") || "N/A"
      } VNĐ`
    );
    console.log(
      `   Phòng ban: ${updatedEmployee.phong_ban_id?.ten_phong_ban || "N/A"}`
    );

    await mongoose.connection.close();
    console.log("\n✅ Đã ngắt kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run the script
assignPosition();
