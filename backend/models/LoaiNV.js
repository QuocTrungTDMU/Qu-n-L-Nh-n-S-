import mongoose from "mongoose";

const loaiNVSchema = new mongoose.Schema(
  {
    ma_loai_nv: {
      type: String,
      required: true,
      unique: true,
    },
    ten_loai_nv: {
      type: String,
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

export default mongoose.model("LoaiNV", loaiNVSchema);
