import mongoose from "mongoose";
import NhanVien from "./models/NhanVien.js";
import PhongBan from "./models/PhongBan.js";

async function fixBrokenPhongBanRefs() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  console.log("🔍 Tìm nhân viên có phong_ban_id broken...\n");

  // Get all employees
  const allEmployees = await NhanVien.find({ trang_thai: 1 });
  console.log(`📊 Tổng số nhân viên đang làm việc: ${allEmployees.length}\n`);

  // Get all valid phong ban IDs
  const validPhongBans = await PhongBan.find();
  const validIds = new Set(validPhongBans.map((pb) => pb._id.toString()));

  console.log(`📋 Phòng ban hợp lệ (${validPhongBans.length}):`);
  validPhongBans.forEach((pb, index) => {
    console.log(
      `   ${index + 1}. ${pb.ten_phong_ban} (${pb.ma_phong_ban}) - ${pb._id}`
    );
  });
  console.log("");

  // Find employees with broken references
  const brokenEmployees = [];

  for (const emp of allEmployees) {
    if (emp.phong_ban_id && !validIds.has(emp.phong_ban_id.toString())) {
      brokenEmployees.push({
        _id: emp._id,
        ma_nv: emp.ma_nv,
        ten_nv: emp.ten_nv,
        broken_id: emp.phong_ban_id,
      });
    }
  }

  console.log(
    `⚠️  Tìm thấy ${brokenEmployees.length} nhân viên có phong_ban_id broken:\n`
  );

  if (brokenEmployees.length === 0) {
    console.log("✅ Không có broken references!");
    process.exit(0);
  }

  brokenEmployees.slice(0, 10).forEach((emp, index) => {
    console.log(`   ${index + 1}. ${emp.ma_nv} - ${emp.ten_nv}`);
    console.log(`      Broken ID: ${emp.broken_id}`);
  });

  if (brokenEmployees.length > 10) {
    console.log(`   ... và ${brokenEmployees.length - 10} nhân viên khác`);
  }

  // Fix: Assign to first available phong ban or set to null
  console.log("\n🔧 Đang fix broken references...\n");

  const defaultPhongBan = validPhongBans[0]; // Gán vào phòng ban đầu tiên

  if (defaultPhongBan) {
    console.log(
      `📌 Gán tất cả vào phòng ban: ${defaultPhongBan.ten_phong_ban}\n`
    );

    let fixedCount = 0;
    for (const emp of brokenEmployees) {
      await NhanVien.updateOne(
        { _id: emp._id },
        { $set: { phong_ban_id: defaultPhongBan._id } }
      );
      console.log(`   ✅ Fixed: ${emp.ma_nv} - ${emp.ten_nv}`);
      fixedCount++;
    }

    console.log(`\n✅ Đã fix ${fixedCount} nhân viên!`);
  } else {
    console.log("⚠️  Không có phòng ban nào! Set phong_ban_id = null\n");

    for (const emp of brokenEmployees) {
      await NhanVien.updateOne(
        { _id: emp._id },
        { $set: { phong_ban_id: null } }
      );
      console.log(`   ✅ Set null: ${emp.ma_nv} - ${emp.ten_nv}`);
    }
  }

  console.log("\n🔍 Kiểm tra lại...");
  const remaining = await NhanVien.find({
    phong_ban_id: { $nin: [...validIds, null] },
    trang_thai: 1,
  });

  console.log(`   Còn lại ${remaining.length} broken references`);

  console.log("\n✅ Hoàn thành!");
  process.exit(0);
}

fixBrokenPhongBanRefs();
