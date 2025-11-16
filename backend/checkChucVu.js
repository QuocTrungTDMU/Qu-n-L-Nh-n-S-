import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const checkData = async () => {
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

    // Tìm nhân viên Trần Văn Thiệu
    const nv = await NhanVien.findOne({ ma_nv: "MNV1571124772" });
    console.log("\n📋 Nhân viên:");
    console.log("Mã:", nv.ma_nv);
    console.log("Tên:", nv.ten_nv);
    console.log("Chức vụ ID:", nv.chuc_vu_id);

    if (nv.chuc_vu_id) {
      const cv = await ChucVu.findById(nv.chuc_vu_id);
      console.log("\n💼 Chức vụ:");
      console.log("ID:", cv._id);
      console.log("Tên:", cv.ten_chuc_vu);
      console.log("Lương ngày:", cv.luong_ngay);

      if (!cv.luong_ngay) {
        console.log("\n❌ Chức vụ chưa có lương ngày!");
        console.log("Cần set lương ngày cho chức vụ này.");
      }
    } else {
      console.log("\n❌ Nhân viên chưa có chức vụ!");
    }

    // Liệt kê tất cả chức vụ và lương ngày
    console.log("\n📊 Danh sách chức vụ:");
    const allChucVu = await ChucVu.find();
    allChucVu.forEach((cv) => {
      console.log(
        `- ${cv.ten_chuc_vu}: ${
          cv.luong_ngay
            ? cv.luong_ngay.toLocaleString("vi-VN") + "đ"
            : "CHƯA CÓ"
        }`
      );
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

checkData();
