import mongoose from "mongoose";

const loaiNhanVienSchema = new mongoose.Schema(
  {
    ma_loai_nv: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    ten_loai_nv: {
      type: String,
      required: [true, "Vui lòng nhập tên loại nhân viên"],
      trim: true,
    },
    ghi_chu: {
      type: String,
      default: "",
      trim: true,
    },
    nguoi_tao: {
      type: String,
      trim: true,
    },
    nguoi_sua: {
      type: String,
      trim: true,
    },
    ngay_tao: {
      type: Date,
      default: Date.now,
    },
    ngay_sua: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

const LoaiNhanVien = mongoose.model(
  "LoaiNhanVien",
  loaiNhanVienSchema,
  "loainvs"
);

export default LoaiNhanVien;
