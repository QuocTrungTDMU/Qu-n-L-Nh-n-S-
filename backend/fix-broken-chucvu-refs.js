import mongoose from "mongoose";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";
import PhongBan from "./models/PhongBan.js";

mongoose
  .connect("mongodb://localhost:27017/quanly_nhansu")
  .then(async () => {
    console.log("✅ Connected to MongoDB\n");

    // Get all valid chuc vus
    const chucvus = await ChucVu.find({});
    console.log(`📋 Có ${chucvus.length} chức vụ hợp lệ trong hệ thống:\n`);
    chucvus.forEach((cv, i) => {
      console.log(
        `${i + 1}. ${cv.ten_chuc_vu} (${cv.ma_chuc_vu}) - ${
          cv.luong_ngay
        } VNĐ/ngày`
      );
    });

    // Get default position (Nhân viên)
    const defaultChucVu = chucvus.find((cv) => cv.ten_chuc_vu === "Nhân viên");
    if (!defaultChucVu) {
      console.error('\n❌ Không tìm thấy chức vụ "Nhân viên" để làm mặc định!');
      process.exit(1);
    }

    console.log(
      `\n✅ Sẽ sử dụng chức vụ mặc định: ${defaultChucVu.ten_chuc_vu} (_id: ${defaultChucVu._id})\n`
    );

    // Get all employees with broken references
    const employees = await NhanVien.find({ trang_thai: 1 }).populate(
      "chuc_vu_id"
    );

    const brokenEmployees = employees.filter((e) => !e.chuc_vu_id);

    console.log(
      `🔍 Tìm thấy ${brokenEmployees.length} nhân viên có chức vụ ID không hợp lệ:\n`
    );

    if (brokenEmployees.length === 0) {
      console.log("✅ Tất cả nhân viên đều có chức vụ hợp lệ!");
      process.exit(0);
    }

    // Fix each employee
    for (const employee of brokenEmployees) {
      console.log(`Đang sửa: ${employee.ma_nv} - ${employee.ten_nv}`);

      // Update to default position
      employee.chuc_vu_id = defaultChucVu._id;
      await employee.save();

      console.log(`   ✅ Đã cập nhật chức vụ → ${defaultChucVu.ten_chuc_vu}\n`);
    }

    console.log(`\n✅ Đã sửa xong ${brokenEmployees.length} nhân viên!`);
    console.log("\n📝 Chi tiết:");
    console.log(`   - Chức vụ mới: ${defaultChucVu.ten_chuc_vu}`);
    console.log(`   - Lương ngày: ${defaultChucVu.luong_ngay} VNĐ`);
    console.log(`   - Số nhân viên được fix: ${brokenEmployees.length}`);

    console.log(
      "\n🎉 Bây giờ bạn có thể thử tính lương cho các nhân viên này!"
    );

    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Error:", err);
    process.exit(1);
  });
