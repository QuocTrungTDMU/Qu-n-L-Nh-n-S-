import mongoose from "mongoose";
import dotenv from "dotenv";
import TaiKhoan from "./models/TaiKhoan.js";
import NhanVien from "./models/NhanVien.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Kết nối MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Danh sách ảnh mẫu (sử dụng ảnh từ AdminLTE demo)
const sampleImages = {
  admin: "user2-160x160.jpg",
  male1: "user3-128x128.jpg",
  male2: "user5-128x128.jpg",
  male3: "user7-128x128.jpg",
  male4: "user8-128x128.jpg",
  female1: "user4-128x128.jpg",
  female2: "user6-128x128.jpg",
};

async function addSampleImages() {
  try {
    console.log("🖼️  Bắt đầu cập nhật hình ảnh mẫu...\n");

    // 1. Cập nhật hình ảnh cho Tài khoản
    console.log("1️⃣  Cập nhật hình ảnh cho Tài khoản:");

    const accounts = await TaiKhoan.find().limit(5);
    console.log(`   Tìm thấy ${accounts.length} tài khoản`);

    const accountImages = [
      sampleImages.admin,
      sampleImages.male1,
      sampleImages.female1,
      sampleImages.male2,
      sampleImages.female2,
    ];

    for (let i = 0; i < accounts.length && i < accountImages.length; i++) {
      await TaiKhoan.updateOne(
        { _id: accounts[i]._id },
        { $set: { hinh_anh: accountImages[i] } }
      );
      console.log(`   ✓ ${accounts[i].email} → ${accountImages[i]}`);
    }

    // 2. Cập nhật hình ảnh cho Nhân viên
    console.log("\n2️⃣  Cập nhật hình ảnh cho Nhân viên:");

    const employees = await NhanVien.find().limit(20);
    console.log(`   Tìm thấy ${employees.length} nhân viên`);

    let imageIndex = 0;
    const imageList = [
      sampleImages.male1,
      sampleImages.female1,
      sampleImages.male2,
      sampleImages.female2,
      sampleImages.male3,
      sampleImages.male4,
    ];

    for (let i = 0; i < employees.length; i++) {
      const employee = employees[i];

      // Chọn ảnh phù hợp với giới tính
      let selectedImage;
      if (employee.gioi_tinh === 1) {
        // Nam - chọn từ danh sách ảnh nam
        const maleImages = [
          sampleImages.male1,
          sampleImages.male2,
          sampleImages.male3,
          sampleImages.male4,
        ];
        selectedImage = maleImages[i % maleImages.length];
      } else {
        // Nữ - chọn từ danh sách ảnh nữ
        const femaleImages = [sampleImages.female1, sampleImages.female2];
        selectedImage = femaleImages[i % femaleImages.length];
      }

      await NhanVien.updateOne(
        { _id: employee._id },
        { $set: { hinh_anh: selectedImage } }
      );

      console.log(
        `   ✓ ${employee.ma_nv} - ${employee.ten_nv} (${
          employee.gioi_tinh === 1 ? "Nam" : "Nữ"
        }) → ${selectedImage}`
      );

      imageIndex++;
    }

    console.log("\n✅ Cập nhật hình ảnh thành công!");
    console.log("\n📝 LƯU Ý:");
    console.log("   - Các ảnh này sử dụng từ AdminLTE demo CDN");
    console.log(
      "   - URL: https://adminlte.io/themes/AdminLTE/dist/img/[tên-file]"
    );
    console.log(
      "   - Frontend sẽ hiển thị từ CDN nếu file không tồn tại local"
    );
    console.log("\n💡 Nếu muốn dùng ảnh local:");
    console.log("   1. Tải ảnh vào: frontend/public/uploads/images/");
    console.log("   2. Hoặc backend/uploads/images/ (nếu serve static)");

    process.exit(0);
  } catch (error) {
    console.error("❌ Lỗi:", error);
    process.exit(1);
  }
}

// Chạy script
addSampleImages();
