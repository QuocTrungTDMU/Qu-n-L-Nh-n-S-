import mongoose from "mongoose";

const tinhTrangHonNhanSchema = new mongoose.Schema(
  {
    ma_tinh_trang: {
      type: String,
      unique: true,
    },
    ten_tinh_trang: {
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

export default mongoose.model("TinhTrangHonNhan", tinhTrangHonNhanSchema);
