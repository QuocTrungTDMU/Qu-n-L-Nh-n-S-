import mongoose from "mongoose";

const chuyenMonSchema = new mongoose.Schema(
  {
    ma_chuyen_mon: {
      type: String,
      required: true,
      unique: true,
    },
    ten_chuyen_mon: {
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

export default mongoose.model("ChuyenMon", chuyenMonSchema);
