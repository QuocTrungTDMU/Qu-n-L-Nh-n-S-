import mongoose from "mongoose";

const khenThuongSchema = new mongoose.Schema(
  {
    ma_khen_thuong: {
      type: String,
      required: true,
      unique: true,
    },
    so_quyet_dinh: {
      type: String,
      required: true,
    },
    ngay_quyet_dinh: {
      type: Date,
      required: true,
    },
    ten_khen_thuong: {
      type: String,
      required: true,
    },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: true,
    },
    loai_khen_thuong_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoaiKhenThuong",
      required: true,
    },
    hinh_thuc: {
      type: String,
      default: "",
    },
    so_tien: {
      type: Number,
      required: true,
      default: 0,
    },
    mo_ta: {
      type: String,
      default: "",
    },
    nguoi_tao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    nguoi_sua_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    // Old fields for backward compatibility
    nguoi_tao: String,
    nguoi_sua: String,
    ngay_tao: Date,
    ngay_sua: Date,
  },
  {
    timestamps: true,
  }
);

khenThuongSchema.index({ nhan_vien_id: 1 });
khenThuongSchema.index({ loai_khen_thuong_id: 1 });
khenThuongSchema.index({ ngay_quyet_dinh: -1 });

export default mongoose.model(
  "KhenThuong",
  khenThuongSchema,
  "khenthuongkyluats"
);
