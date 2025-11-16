import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const checkImages = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected");

    const NhanVien = mongoose.model(
      "NhanVien",
      new mongoose.Schema({}, { collection: "nhanviens" })
    );

    const nv = await NhanVien.findOne().select("ma_nv ten_nv hinh_anh");
    console.log("\n📸 Nhân viên mẫu:");
    console.log("Mã:", nv.ma_nv);
    console.log("Tên:", nv.ten_nv);
    console.log("Hình ảnh:", nv.hinh_anh);

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
};

checkImages();
