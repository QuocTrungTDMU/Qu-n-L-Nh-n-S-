import mongoose from "mongoose";
import ChiTietNhom from "./models/ChiTietNhom.js";
import NhanVien from "./models/NhanVien.js";
import ChucVu from "./models/ChucVu.js";
import PhongBan from "./models/PhongBan.js";

async function testNhomEmployees() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  // Get a group ID from earlier test
  const nhomId = "6909270adf08337fc51d31ce"; // Nhóm tổ chức sự kiện

  console.log(`🔍 Testing getNhomEmployees for nhom: ${nhomId}\n`);

  const chiTietNhoms = await ChiTietNhom.find({ nhom_id: nhomId })
    .populate({
      path: "nhan_vien_id",
      populate: [
        { path: "chuc_vu_id", select: "ten_chuc_vu" },
        { path: "phong_ban_id", select: "ten_phong_ban" },
      ],
    })
    .sort({ ngay_them: -1 });

  console.log(`Found ${chiTietNhoms.length} employees\n`);

  chiTietNhoms.forEach((ct, index) => {
    if (!ct.nhan_vien_id) {
      console.log(`${index + 1}. ❌ Employee not found`);
      return;
    }

    const emp = ct.nhan_vien_id;
    console.log(`${index + 1}. ${emp.ten_nv}`);
    console.log(`   - ma_nv: ${emp.ma_nv}`);
    console.log(`   - chuc_vu_id:`, emp.chuc_vu_id);
    console.log(`   - phong_ban_id:`, emp.phong_ban_id);
    console.log("");
  });

  process.exit(0);
}

testNhomEmployees();
