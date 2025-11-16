import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const checkEmployee = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected");

    const NhanVien = mongoose.model(
      "NhanVien",
      new mongoose.Schema({}, { collection: "nhanviens" })
    );
    const ChucVu = mongoose.model(
      "ChucVu",
      new mongoose.Schema({}, { collection: "chucvus" })
    );

    // Lấy nhân viên đầu tiên
    const nv = await NhanVien.findOne({ ma_nv: "MNV1571124772" });
    console.log("\n📋 Nhân viên:");
    console.log("ID:", nv._id);
    console.log("Tên:", nv.ten_nv);
    console.log("Chức vụ ID:", nv.chuc_vu_id);

    // Lấy thông tin chức vụ
    if (nv.chuc_vu_id) {
      const cv = await ChucVu.findById(nv.chuc_vu_id);
      console.log("\n💼 Chức vụ:");
      console.log("ID:", cv._id);
      console.log("Tên:", cv.ten_chuc_vu);
      console.log("Lương ngày:", cv.luong_ngay);
    } else {
      console.log("\n❌ Nhân viên chưa có chức vụ!");
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

checkEmployee();
