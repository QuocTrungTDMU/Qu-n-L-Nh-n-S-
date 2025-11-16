import mongoose from "mongoose";

const loaiKhenThuongKyLuatSchema = new mongoose.Schema(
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
    hinh_thuc: {
      type: Number, // 1: Khen thưởng, 2: Kỷ luật
      required: true,
    },
    ghi_chu: String,
    nguoi_tao: String,
    ngay_tao: Date,
    nguoi_sua: String,
    ngay_sua: Date,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "LoaiKhenThuongKyLuat",
  loaiKhenThuongKyLuatSchema
);
