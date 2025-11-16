import mongoose from "mongoose";
import NhanVien from "./models/NhanVien.js";
import PhongBan from "./models/PhongBan.js";

async function checkAndFixPhongBan() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  // Count employees without phong_ban
  const employeesWithoutPB = await NhanVien.countDocuments({
    phong_ban_id: null,
    trang_thai: 1,
  });

  console.log(
    `📊 Tổng số nhân viên đang làm việc không có phòng ban: ${employeesWithoutPB}\n`
  );

  if (employeesWithoutPB === 0) {
    console.log("✅ Tất cả nhân viên đã có phòng ban!");
    process.exit(0);
  }

  // Get list of phong ban
  const phongBans = await PhongBan.find();
  console.log("📋 Danh sách phòng ban:");
  phongBans.forEach((pb, index) => {
    console.log(`   ${index + 1}. ${pb.ten_phong_ban} (${pb.ma_phong_ban})`);
  });

  // Get employees without phong_ban
  const employees = await NhanVien.find({
    phong_ban_id: null,
    trang_thai: 1,
  }).select("ma_nv ten_nv chuc_vu_id");

  console.log(`\n👥 Nhân viên chưa có phòng ban:`);
  employees.forEach((emp, index) => {
    console.log(`   ${index + 1}. ${emp.ma_nv} - ${emp.ten_nv}`);
  });

  console.log("\n💡 Để gán phòng ban cho các nhân viên này:");
  console.log('   1. Vào trang "Sửa nhân viên" trên web');
  console.log("   2. Hoặc chạy lệnh update trực tiếp:");
  console.log('\n   Ví dụ gán tất cả vào phòng "Hành chính":');
  console.log(
    `   await NhanVien.updateMany({ phong_ban_id: null, trang_thai: 1 }, { phong_ban_id: '${phongBans[0]?._id}' });`
  );

  process.exit(0);
}

checkAndFixPhongBan();
