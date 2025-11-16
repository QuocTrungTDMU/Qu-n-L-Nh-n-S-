/**
 * Script Import dữ liệu từ JSON vào MongoDB
 * Chạy: node import-from-mysql.js
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Import models
import BangCap from "./models/BangCap.js";
import TrinhDo from "./models/TrinhDo.js";
import ChuyenMon from "./models/ChuyenMon.js";
import LoaiNV from "./models/LoaiNV.js";
import QuocTich from "./models/QuocTich.js";
import DanToc from "./models/DanToc.js";
import TonGiao from "./models/TonGiao.js";
import TinhTrangHonNhan from "./models/TinhTrangHonNhan.js";
import PhongBan from "./models/PhongBan.js";
import ChucVu from "./models/ChucVu.js";
import LoaiKhenThuongKyLuat from "./models/LoaiKhenThuongKyLuat.js";
import Nhom from "./models/Nhom.js";
import TaiKhoan from "./models/TaiKhoan.js";
import NhanVien from "./models/NhanVien.js";
import Luong from "./models/Luong.js";
import ChinhLuong from "./models/ChinhLuong.js";
import CongTac from "./models/CongTac.js";
import KhenThuongKyLuat from "./models/KhenThuongKyLuat.js";
import ChiTietNhom from "./models/ChiTietNhom.js";

// Đường dẫn đến thư mục exports
const exportsDir = path.join(__dirname, "../../quanlynhansu/exports");

// Mapping giữa tên bảng và Model
const tableModelMap = {
  bang_cap: BangCap,
  trinh_do: TrinhDo,
  chuyen_mon: ChuyenMon,
  loai_nv: LoaiNV,
  quoc_tich: QuocTich,
  dan_toc: DanToc,
  ton_giao: TonGiao,
  tinh_trang_hon_nhan: TinhTrangHonNhan,
  phong_ban: PhongBan,
  chuc_vu: ChucVu,
  loai_khen_thuong_ky_luat: LoaiKhenThuongKyLuat,
  nhom: Nhom,
  tai_khoan: TaiKhoan,
  nhanvien: NhanVien,
  luong: Luong,
  chinh_luong: ChinhLuong,
  cong_tac: CongTac,
  khen_thuong_ky_luat: KhenThuongKyLuat,
  chi_tiet_nhom: ChiTietNhom,
};

// Mapping MySQL ID sang MongoDB ObjectId
const idMaps = {};

// Hàm chuyển đổi dữ liệu từ MySQL sang MongoDB format
function transformData(tableName, record) {
  const transformed = { ...record };

  // Loại bỏ id cũ (sẽ dùng _id của MongoDB)
  delete transformed.id;

  // Xóa tất cả fields *_id có giá trị là string (sẽ được replace bởi ObjectId)
  Object.keys(transformed).forEach((key) => {
    if (key.endsWith("_id") && typeof transformed[key] === "string") {
      // Giữ lại để map sau, nhưng sẽ xóa cuối cùng
    }
  });

  // Auto-generate ma_* nếu không có (cho các bảng tra cứu)
  if (tableName === "quoc_tich" && !transformed.ma_quoc_tich) {
    transformed.ma_quoc_tich = `QT${record.id}`;
  }
  if (tableName === "dan_toc" && !transformed.ma_dan_toc) {
    transformed.ma_dan_toc = `DT${record.id}`;
  }
  if (tableName === "ton_giao" && !transformed.ma_ton_giao) {
    transformed.ma_ton_giao = `TG${record.id}`;
  }
  if (tableName === "tinh_trang_hon_nhan" && !transformed.ma_tinh_trang) {
    transformed.ma_tinh_trang = `HN${record.id}`;
  }

  // Fix missing hinh_thuc for loai_khen_thuong_ky_luat
  if (tableName === "loai_khen_thuong_ky_luat" && !transformed.hinh_thuc) {
    // Infer from ma_loai or default to 1 (khen thưởng)
    transformed.hinh_thuc = record.id >= 14 ? 2 : 1;
  }

  // Transform theo từng bảng
  switch (tableName) {
    case "tai_khoan":
      transformed.email = record.email || `user${record.id}@qlns.com`;
      transformed.ho = record.ho || "";
      transformed.ten = record.ten || "";
      transformed.quyen = parseInt(record.quyen) || 1;
      transformed.hinh_anh = record.hinh_anh || "default.png";
      break;

    case "nhanvien":
      // Chuyển foreign keys sang ObjectId - MySQL đã có underscore rồi!
      if (
        record.phong_ban_id &&
        idMaps.phong_ban &&
        idMaps.phong_ban[record.phong_ban_id]
      ) {
        transformed.phong_ban_id = idMaps.phong_ban[record.phong_ban_id];
      }
      if (
        record.chuc_vu_id &&
        idMaps.chuc_vu &&
        idMaps.chuc_vu[record.chuc_vu_id]
      ) {
        transformed.chuc_vu_id = idMaps.chuc_vu[record.chuc_vu_id];
      }
      if (
        record.trinh_do_id &&
        idMaps.trinh_do &&
        idMaps.trinh_do[record.trinh_do_id]
      ) {
        transformed.trinh_do_id = idMaps.trinh_do[record.trinh_do_id];
      }
      if (
        record.chuyen_mon_id &&
        idMaps.chuyen_mon &&
        idMaps.chuyen_mon[record.chuyen_mon_id]
      ) {
        transformed.chuyen_mon_id = idMaps.chuyen_mon[record.chuyen_mon_id];
      }
      if (
        record.bang_cap_id &&
        idMaps.bang_cap &&
        idMaps.bang_cap[record.bang_cap_id]
      ) {
        transformed.bang_cap_id = idMaps.bang_cap[record.bang_cap_id];
      }
      if (
        record.loai_nv_id &&
        idMaps.loai_nv &&
        idMaps.loai_nv[record.loai_nv_id]
      ) {
        transformed.loai_nv_id = idMaps.loai_nv[record.loai_nv_id];
      }
      if (
        record.dan_toc_id &&
        idMaps.dan_toc &&
        idMaps.dan_toc[record.dan_toc_id]
      ) {
        transformed.dan_toc_id = idMaps.dan_toc[record.dan_toc_id];
      }
      if (
        record.ton_giao_id &&
        idMaps.ton_giao &&
        idMaps.ton_giao[record.ton_giao_id]
      ) {
        transformed.ton_giao_id = idMaps.ton_giao[record.ton_giao_id];
      }
      if (
        record.quoc_tich_id &&
        idMaps.quoc_tich &&
        idMaps.quoc_tich[record.quoc_tich_id]
      ) {
        transformed.quoc_tich_id = idMaps.quoc_tich[record.quoc_tich_id];
      }
      if (
        record.hon_nhan_id &&
        idMaps.tinh_trang_hon_nhan &&
        idMaps.tinh_trang_hon_nhan[record.hon_nhan_id]
      ) {
        transformed.tinh_trang_hon_nhan_id =
          idMaps.tinh_trang_hon_nhan[record.hon_nhan_id];
        delete transformed.hon_nhan_id; // Xóa field này vì MongoDB dùng tên khác
      }

      // Xóa các field ID khác không cần thiết
      delete transformed.nguoi_tao_id;
      delete transformed.nguoi_sua_id;

      // Convert số sang number
      transformed.gioi_tinh = parseInt(record.gioi_tinh) || 1;
      transformed.trang_thai = parseInt(record.trang_thai) || 1;
      break;

    case "luong":
      if (
        record.nhanvien_id &&
        idMaps.nhanvien &&
        idMaps.nhanvien[record.nhanvien_id]
      ) {
        transformed.nhan_vien_id = idMaps.nhanvien[record.nhanvien_id];
        delete transformed.nhanvien_id; // Xóa field cũ
      } else {
        // Debug: In ra để xem tại sao không match
        console.log(
          `   ⚠️  Skip luong ID ${record.id}: nhanvien_id="${
            record.nhanvien_id
          }", idMaps.nhanvien exists: ${!!idMaps.nhanvien}, keys: ${
            idMaps.nhanvien ? Object.keys(idMaps.nhanvien).join(",") : "none"
          }`
        );
        return null;
      }
      delete transformed.nguoi_tao_id;
      delete transformed.nguoi_sua_id;

      transformed.heso_luong = parseFloat(record.heso_luong) || 0;
      transformed.luong_co_ban = parseFloat(record.luong_co_ban) || 0;
      transformed.heso_phu_cap = parseFloat(record.heso_phu_cap) || 0;
      transformed.khoan_cong_khac = parseFloat(record.khoan_cong_khac) || 0;
      break;

    case "cong_tac":
      if (
        record.nhanvien_id &&
        idMaps.nhanvien &&
        idMaps.nhanvien[record.nhanvien_id]
      ) {
        transformed.nhan_vien_id = idMaps.nhanvien[record.nhanvien_id];
        delete transformed.nhanvien_id;
      } else {
        console.log(
          `   ⚠️  Skip cong_tac ID ${record.id}: nhanvien_id ${record.nhanvien_id} not found`
        );
        return null;
      }

      // Fix invalid date
      if (record.ngay_sua && record.ngay_sua.startsWith("0000-00-00")) {
        delete transformed.ngay_sua;
      }
      break;

    case "khen_thuong_ky_luat":
      if (
        record.nhanvien_id &&
        idMaps.nhanvien &&
        idMaps.nhanvien[record.nhanvien_id]
      ) {
        transformed.nhan_vien_id = idMaps.nhanvien[record.nhanvien_id];
        delete transformed.nhanvien_id;
      } else {
        console.log(
          `   ⚠️  Skip khen_thuong_ky_luat ID ${record.id}: nhanvien_id ${record.nhanvien_id} not found`
        );
        return null;
      }

      if (
        record.loai_kt_id &&
        idMaps.loai_khen_thuong_ky_luat &&
        idMaps.loai_khen_thuong_ky_luat[record.loai_kt_id]
      ) {
        transformed.loai_id =
          idMaps.loai_khen_thuong_ky_luat[record.loai_kt_id];
        delete transformed.loai_kt_id; // Xóa field cũ
      } else {
        console.log(
          `   ⚠️  Skip khen_thuong_ky_luat ID ${record.id}: loai_kt_id ${record.loai_kt_id} not found`
        );
        return null;
      }
      transformed.hinh_thuc = parseInt(record.hinh_thuc) || 1;
      break;

    case "chi_tiet_nhom":
      if (
        record.nhan_vien_id &&
        idMaps.nhanvien &&
        idMaps.nhanvien[record.nhan_vien_id]
      ) {
        transformed.nhan_vien_id = idMaps.nhanvien[record.nhan_vien_id];
      } else {
        console.log(
          `   ⚠️  Skip chi_tiet_nhom ID ${record.id}: nhan_vien_id ${record.nhan_vien_id} not found`
        );
        return null;
      }
      break;

    case "chinh_luong":
      if (
        record.nhanvien_id &&
        idMaps.nhanvien &&
        idMaps.nhanvien[record.nhanvien_id]
      ) {
        transformed.nhan_vien_id = idMaps.nhanvien[record.nhanvien_id];
      }
      delete transformed.nhanvien_id;
      delete transformed.nguoi_tao_id;
      delete transformed.nguoi_sua_id;

      transformed.heso_luong_cu = parseFloat(record.heso_luong_cu) || 0;
      transformed.heso_luong_moi = parseFloat(record.heso_luong_moi) || 0;
      break;
  }

  return transformed;
}

// Hàm import một bảng
async function importTable(tableName) {
  const filePath = path.join(exportsDir, `${tableName}.json`);

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File không tồn tại: ${tableName}.json`);
    return 0;
  }

  const Model = tableModelMap[tableName];
  if (!Model) {
    console.log(`⚠️  Không tìm thấy model cho bảng: ${tableName}`);
    return 0;
  }

  console.log(`📦 Importing ${tableName}...`);

  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  if (!data || data.length === 0) {
    console.log(`   ⏭️  Bảng ${tableName} không có dữ liệu`);
    return 0;
  }

  idMaps[tableName] = {};
  let imported = 0;

  for (const record of data) {
    try {
      const transformed = transformData(tableName, record);

      // Skip nếu transform trả về null
      if (!transformed) {
        continue;
      }
      const doc = await Model.create(transformed);

      // Lưu mapping ID cũ -> ObjectId mới
      idMaps[tableName][record.id] = doc._id;
      imported++;
    } catch (error) {
      console.error(
        `   ❌ Error importing record ID ${record.id}:`,
        error.message
      );
    }
  }

  console.log(`   ✅ Imported ${imported}/${data.length} records`);
  return imported;
}

// Main function
async function main() {
  try {
    console.log("🚀 Bắt đầu import dữ liệu vào MongoDB...\n");

    // Kết nối MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Đã kết nối MongoDB\n");

    // Kiểm tra thư mục exports
    if (!fs.existsSync(exportsDir)) {
      console.error("❌ Không tìm thấy thư mục exports!");
      console.log("   Vui lòng chạy script export-to-json.php trước\n");
      process.exit(1);
    }

    // Đọc metadata
    const metadataPath = path.join(exportsDir, "_metadata.json");
    if (fs.existsSync(metadataPath)) {
      const metadata = JSON.parse(fs.readFileSync(metadataPath, "utf-8"));
      console.log("📊 Metadata:");
      console.log(`   Database: ${metadata.database}`);
      console.log(`   Export date: ${metadata.export_date}`);
      console.log(`   Total tables: ${metadata.total_tables}`);
      console.log(`   Total records: ${metadata.total_records}\n`);
    }

    // Xóa dữ liệu cũ (nếu có)
    console.log("🗑️  Xóa dữ liệu cũ...");
    await Promise.all(
      Object.values(tableModelMap).map((Model) => Model.deleteMany({}))
    );
    console.log("   ✅ Đã xóa dữ liệu cũ\n");

    // Import theo thứ tự (bảng tra cứu trước, bảng có FK sau)
    const tables = [
      "bang_cap",
      "trinh_do",
      "chuyen_mon",
      "loai_nv",
      "quoc_tich",
      "dan_toc",
      "ton_giao",
      "tinh_trang_hon_nhan",
      "phong_ban",
      "chuc_vu",
      "loai_khen_thuong_ky_luat",
      "nhom",
      "tai_khoan",
      "nhanvien",
      "luong",
      "chinh_luong",
      "cong_tac",
      "khen_thuong_ky_luat",
      "chi_tiet_nhom",
    ];

    let totalImported = 0;
    for (const table of tables) {
      const count = await importTable(table);
      totalImported += count;
    }

    console.log(`\n✅ Import hoàn tất!`);
    console.log(
      `📊 Tổng cộng: ${totalImported} records đã được import vào MongoDB`
    );

    // Lưu ID mapping để debug
    const mappingPath = path.join(__dirname, "id-mapping.json");
    fs.writeFileSync(mappingPath, JSON.stringify(idMaps, null, 2));
    console.log(`📁 ID mapping đã lưu tại: ${mappingPath}\n`);
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("👋 Đã đóng kết nối MongoDB");
  }
}

main();
