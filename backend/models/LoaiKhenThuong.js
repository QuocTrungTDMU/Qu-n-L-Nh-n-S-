import mongoose from "mongoose";

const loaiKhenThuongSchema = new mongoose.Schema(
  {
    ma_loai: {
      type: String,
      required: true,
      unique: true,
    },
    ten_loai: {
      type: String,
      required: true,
    },
    mo_ta: {
      type: String,
      default: "",
    },
    flag: {
      type: Number,
      default: 1, // 1 = Khen thưởng, 0 = Kỷ luật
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
  },
  {
    timestamps: true,
  }
);

loaiKhenThuongSchema.index({ ten_loai: 1 });
loaiKhenThuongSchema.index({ flag: 1 });

export default mongoose.model(
  "LoaiKhenThuong",
  loaiKhenThuongSchema,
  "loaikhenthuongkyluats"
);
