import mongoose from "mongoose";
import dotenv from "dotenv";

// Load env vars
dotenv.config();

// Import models
import TinhTrangHonNhan from "./models/TinhTrangHonNhan.js";
import QuocTich from "./models/QuocTich.js";
import TonGiao from "./models/TonGiao.js";
import DanToc from "./models/DanToc.js";
import TrinhDo from "./models/TrinhDo.js";
import ChuyenMon from "./models/ChuyenMon.js";
import BangCap from "./models/BangCap.js";
import PhongBan from "./models/PhongBan.js";
import ChucVu from "./models/ChucVu.js";
import LoaiNhanVien from "./models/LoaiNhanVien.js";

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

// Seed data
const seedAllData = async () => {
  try {
    await connectDB();

    // 1. Tình trạng hôn nhân
    await TinhTrangHonNhan.deleteMany();
    const honNhanData = [
      { ma_tinh_trang: "TTH1", ten_tinh_trang: "Độc thân" },
      { ma_tinh_trang: "TTH2", ten_tinh_trang: "Đã kết hôn" },
      { ma_tinh_trang: "TTH3", ten_tinh_trang: "Ly hôn" },
      { ma_tinh_trang: "TTH4", ten_tinh_trang: "Góa" },
    ];
    await TinhTrangHonNhan.insertMany(honNhanData);
    console.log("✅ Đã seed Tình trạng hôn nhân");

    // 2. Quốc tịch
    await QuocTich.deleteMany();
    const quocTichData = [
      { ma_quoc_tich: "QT1", ten_quoc_tich: "Việt Nam" },
      { ma_quoc_tich: "QT2", ten_quoc_tich: "Hoa Kỳ" },
      { ma_quoc_tich: "QT3", ten_quoc_tich: "Nhật Bản" },
      { ma_quoc_tich: "QT4", ten_quoc_tich: "Hàn Quốc" },
      { ma_quoc_tich: "QT5", ten_quoc_tich: "Trung Quốc" },
      { ma_quoc_tich: "QT6", ten_quoc_tich: "Thái Lan" },
      { ma_quoc_tich: "QT7", ten_quoc_tich: "Singapore" },
    ];
    await QuocTich.insertMany(quocTichData);
    console.log("✅ Đã seed Quốc tịch");

    // 3. Tôn giáo
    await TonGiao.deleteMany();
    const tonGiaoData = [
      { ma_ton_giao: "TG1", ten_ton_giao: "Không" },
      { ma_ton_giao: "TG2", ten_ton_giao: "Phật giáo" },
      { ma_ton_giao: "TG3", ten_ton_giao: "Công giáo" },
      { ma_ton_giao: "TG4", ten_ton_giao: "Tin lành" },
      { ma_ton_giao: "TG5", ten_ton_giao: "Hồi giáo" },
      { ma_ton_giao: "TG6", ten_ton_giao: "Cao Đài" },
      { ma_ton_giao: "TG7", ten_ton_giao: "Hòa Hảo" },
    ];
    await TonGiao.insertMany(tonGiaoData);
    console.log("✅ Đã seed Tôn giáo");

    // 4. Dân tộc
    await DanToc.deleteMany();
    const danTocData = [
      { ma_dan_toc: "DT1", ten_dan_toc: "Kinh" },
      { ma_dan_toc: "DT2", ten_dan_toc: "Tày" },
      { ma_dan_toc: "DT3", ten_dan_toc: "Thái" },
      { ma_dan_toc: "DT4", ten_dan_toc: "Mường" },
      { ma_dan_toc: "DT5", ten_dan_toc: "Khmer" },
      { ma_dan_toc: "DT6", ten_dan_toc: "Hoa" },
      { ma_dan_toc: "DT7", ten_dan_toc: "Nùng" },
      { ma_dan_toc: "DT8", ten_dan_toc: "H'Mông" },
      { ma_dan_toc: "DT9", ten_dan_toc: "Dao" },
      { ma_dan_toc: "DT10", ten_dan_toc: "Gia Rai" },
      { ma_dan_toc: "DT11", ten_dan_toc: "Ê Đê" },
      { ma_dan_toc: "DT12", ten_dan_toc: "Ba Na" },
      { ma_dan_toc: "DT13", ten_dan_toc: "Sán Chay" },
      { ma_dan_toc: "DT14", ten_dan_toc: "Chăm" },
      { ma_dan_toc: "DT15", ten_dan_toc: "Khác" },
    ];
    await DanToc.insertMany(danTocData);
    console.log("✅ Đã seed Dân tộc");

    // 5. Trình độ
    await TrinhDo.deleteMany();
    const trinhDoData = [
      {
        ma_trinh_do: "MTD1569651854",
        ten_trinh_do: "Trung cấp",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:24:14"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:24:14"),
      },
      {
        ma_trinh_do: "MTD1569651875",
        ten_trinh_do: "Cao đẳng",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:24:35"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:24:35"),
      },
      {
        ma_trinh_do: "MTD1569651904",
        ten_trinh_do: "Đại học",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:25:04"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:25:04"),
      },
      {
        ma_trinh_do: "MTD1569651934",
        ten_trinh_do: "Thạc sĩ",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:25:34"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:25:34"),
      },
      {
        ma_trinh_do: "MTD1569651954",
        ten_trinh_do: "Tiến sĩ",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:25:54"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:25:54"),
      },
    ];
    await TrinhDo.insertMany(trinhDoData);
    console.log("✅ Đã seed Trình độ");

    // 6. Chuyên môn
    await ChuyenMon.deleteMany();
    const chuyenMonData = [
      {
        ma_chuyen_mon: "MCM1569652463",
        ten_chuyen_mon: "Thạc sĩ khoa học tự nhiên",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:23"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:23"),
      },
      {
        ma_chuyen_mon: "MCM1569652469",
        ten_chuyen_mon: "Thạc sĩ quản trị kinh doanh",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:29"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:29"),
      },
      {
        ma_chuyen_mon: "MCM1569652475",
        ten_chuyen_mon: "Cử nhân quản trị và chính sách công",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:35"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:35"),
      },
    ];
    await ChuyenMon.insertMany(chuyenMonData);
    console.log("✅ Đã seed Chuyên môn");

    // 7. Bằng cấp
    await BangCap.deleteMany();
    const bangCapData = [
      {
        ma_bang_cap: "MBC1569652441",
        ten_bang_cap: "Cử nhân kế toán",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:01"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:01"),
      },
      {
        ma_bang_cap: "MBC1569652448",
        ten_bang_cap: "Cử nhân luật",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:08"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:08"),
      },
      {
        ma_bang_cap: "MBC1569652456",
        ten_bang_cap: "Cử nhân quản trị và chính sách công",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:16"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:16"),
      },
      {
        ma_bang_cap: "MBC1569652463",
        ten_bang_cap: "Thạc sĩ khoa học xã hội",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-28 13:34:23"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-28 13:34:23"),
      },
    ];
    await BangCap.insertMany(bangCapData);
    console.log("✅ Đã seed Bằng cấp");

    // 8. Phòng ban
    await PhongBan.deleteMany();
    const phongBanData = [
      {
        ma_phong_ban: "MPB1569563282",
        ten_phong_ban: "Phòng Hành chính",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 12:48:02"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 12:48:02"),
      },
      {
        ma_phong_ban: "MPB1569563293",
        ten_phong_ban: "Phòng Kế toán",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 12:48:13"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 12:48:13"),
      },
      {
        ma_phong_ban: "MPB1569563304",
        ten_phong_ban: "Phòng Kinh doanh",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 12:48:24"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 12:48:24"),
      },
      {
        ma_phong_ban: "MPB1569563313",
        ten_phong_ban: "Phòng Nhân sự",
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 12:48:33"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 12:48:33"),
      },
    ];
    await PhongBan.insertMany(phongBanData);
    console.log("✅ Đã seed Phòng ban");

    // 9. Chức vụ
    await ChucVu.deleteMany();
    const chucVuData = [
      {
        ma_chuc_vu: "MCV1569565306",
        ten_chuc_vu: "Giám đốc",
        he_so_luong: 5.0,
        luong_ngay: 500000,
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 13:21:46"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 13:21:46"),
      },
      {
        ma_chuc_vu: "MCV1569565325",
        ten_chuc_vu: "Phó giám đốc",
        he_so_luong: 4.5,
        luong_ngay: 450000,
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 13:22:05"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 13:22:05"),
      },
      {
        ma_chuc_vu: "MCV1569565343",
        ten_chuc_vu: "Trưởng phòng",
        he_so_luong: 4.0,
        luong_ngay: 400000,
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 13:22:23"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 13:22:23"),
      },
      {
        ma_chuc_vu: "MCV1569565361",
        ten_chuc_vu: "Phó phòng",
        he_so_luong: 3.5,
        luong_ngay: 350000,
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 13:22:41"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 13:22:41"),
      },
      {
        ma_chuc_vu: "MCV1569565377",
        ten_chuc_vu: "Nhân viên",
        he_so_luong: 3.0,
        luong_ngay: 300000,
        ghi_chu: "",
        nguoi_tao: "Đào Thanh Huy",
        ngay_tao: new Date("2019-09-27 13:22:57"),
        nguoi_sua: "Đào Thanh Huy",
        ngay_sua: new Date("2019-09-27 13:22:57"),
      },
    ];
    await ChucVu.insertMany(chucVuData);
    console.log("✅ Đã seed Chức vụ");

    // 10. Loại nhân viên (already exists)
    console.log("ℹ️  Loại nhân viên đã có sẵn");

    console.log("\n🎉 HOÀN THÀNH! Đã seed tất cả dữ liệu lookup");
    process.exit();
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

seedAllData();
