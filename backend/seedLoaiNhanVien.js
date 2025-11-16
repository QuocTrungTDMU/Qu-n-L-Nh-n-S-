import mongoose from "mongoose";
import dotenv from "dotenv";
import LoaiNhanVien from "./models/LoaiNhanVien.js";

// Load env vars
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};

// Seed data for loai_nv
const loaiNhanVienData = [
  {
    ma_loai_nv: "LNV1569654834",
    ten_loai_nv: "Nhân viên chính thức",
    ghi_chu: "",
    nguoi_tao: "Đào Thanh Huy",
    ngay_tao: new Date("2019-09-28 14:13:54"),
    nguoi_sua: "Đào Thanh Huy",
    ngay_sua: new Date("2019-09-28 14:13:54"),
  },
  {
    ma_loai_nv: "LNV1569654844",
    ten_loai_nv: "Nhân viên thực tập",
    ghi_chu: "",
    nguoi_tao: "Đào Thanh Huy",
    ngay_tao: new Date("2019-09-28 14:14:04"),
    nguoi_sua: "Đào Thanh Huy",
    ngay_sua: new Date("2019-09-28 14:14:04"),
  },
  {
    ma_loai_nv: "LNV1569654850",
    ten_loai_nv: "Nhân viên thời vụ",
    ghi_chu: "",
    nguoi_tao: "Đào Thanh Huy",
    ngay_tao: new Date("2019-09-28 14:14:10"),
    nguoi_sua: "Đào Thanh Huy",
    ngay_sua: new Date("2019-09-28 14:14:10"),
  },
];

// Import data
const importData = async () => {
  try {
    await connectDB();

    // Delete existing data
    await LoaiNhanVien.deleteMany();
    console.log("🗑️  Đã xóa dữ liệu cũ");

    // Insert new data
    await LoaiNhanVien.insertMany(loaiNhanVienData);
    console.log("✅ Đã import loại nhân viên thành công");

    process.exit();
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

importData();
