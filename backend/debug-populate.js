import mongoose from "mongoose";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";
import PhongBan from "./models/PhongBan.js";

mongoose
  .connect("mongodb://localhost:27017/quanly_nhansu")
  .then(async () => {
    console.log("✅ Connected to MongoDB\n");

    console.log("=== KIỂM TRA POPULATE THỰC TẾ ===\n");

    const employees = await NhanVien.find({ trang_thai: 1 }).populate(
      "chuc_vu_id phong_ban_id"
    );

    console.log(`Tổng số nhân viên đang làm việc: ${employees.length}\n`);

    employees.forEach((e, i) => {
      console.log(`${i + 1}. Mã: ${e.ma_nv} - Tên: ${e.ten_nv}`);
      console.log(`   _id: ${e._id}`);
      console.log(`   chuc_vu_id field exists: ${e.chuc_vu_id !== undefined}`);
      console.log(`   chuc_vu_id type: ${typeof e.chuc_vu_id}`);
      console.log(`   chuc_vu_id value: ${e.chuc_vu_id}`);

      if (e.chuc_vu_id) {
        console.log(
          `   ✅ Populated - Tên chức vụ: ${e.chuc_vu_id.ten_chuc_vu}`
        );
        console.log(`   ✅ Lương ngày: ${e.chuc_vu_id.luong_ngay} VNĐ`);
      } else {
        console.log(`   ❌ KHÔNG POPULATE ĐƯỢC - chuc_vu_id là NULL/UNDEFINED`);
      }
      console.log("");
    });

    console.log("\n=== KIỂM TRA TRỰC TIẾP TỪ COLLECTION ===\n");
    const rawEmployees = await mongoose.connection.db
      .collection("nhanviens")
      .find({ trang_thai: 1 })
      .toArray();

    rawEmployees.forEach((e, i) => {
      console.log(`${i + 1}. ${e.ma_nv}`);
      console.log(`   chuc_vu_id raw: ${e.chuc_vu_id}`);
      console.log(`   chuc_vu_id type: ${typeof e.chuc_vu_id}`);
      console.log("");
    });

    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Error:", err);
    process.exit(1);
  });
