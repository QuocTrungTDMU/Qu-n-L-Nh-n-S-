import mongoose from "mongoose";
import NhanVien from "./models/NhanVien.js";
import PhongBan from "./models/PhongBan.js";
import ChucVu from "./models/ChucVu.js";

async function checkSpecificEmployees() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  const employeeIds = [
    "MNV1571124337", // Trần Diễm My
    "MNV1569835233", // Trần Mai Phương
    "MNV1569831824", // Nguyễn Thị Mỹ Phương
  ];

  for (const ma_nv of employeeIds) {
    const emp = await NhanVien.findOne({ ma_nv })
      .populate("phong_ban_id", "ten_phong_ban ma_phong_ban")
      .populate("chuc_vu_id", "ten_chuc_vu");

    console.log(`👤 ${emp.ma_nv} - ${emp.ten_nv}`);
    console.log(`   - phong_ban_id (raw):`, emp.phong_ban_id);
    console.log(`   - chuc_vu_id:`, emp.chuc_vu_id);

    // Check raw data
    const rawEmp = await mongoose.connection.db
      .collection("nhanviens")
      .findOne({ ma_nv });
    console.log(`   - phong_ban_id (DB):`, rawEmp.phong_ban_id);
    console.log("");
  }

  process.exit(0);
}

checkSpecificEmployees();
