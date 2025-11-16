import mongoose from "mongoose";

const luongSchema = new mongoose.Schema(
  {
    ma_luong: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: true,
    },
    luong_thang: {
      type: Number,
      required: true,
      min: 0,
    },
    ngay_cong: {
      type: Number,
      required: true,
      min: 0,
      max: 31,
    },
    phu_cap: {
      type: Number,
      default: 0,
      min: 0,
    },
    khoan_nop: {
      type: Number,
      default: 0,
      min: 0,
    },
    tam_ung: {
      type: Number,
      default: 0,
      min: 0,
    },
    thuc_lanh: {
      type: Number,
      required: true,
      min: 0,
    },
    ngay_cham: {
      type: Date,
      required: true,
    },
    ghi_chu: {
      type: String,
      trim: true,
    },
    nguoi_tao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    ngay_tao: {
      type: Date,
      default: Date.now,
    },
    nguoi_sua_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    ngay_sua: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
luongSchema.index({ ma_luong: 1 });
luongSchema.index({ nhanvien_id: 1 });
luongSchema.index({ ngay_cham: -1 });

const Luong = mongoose.model("Luong", luongSchema);

export default Luong;
