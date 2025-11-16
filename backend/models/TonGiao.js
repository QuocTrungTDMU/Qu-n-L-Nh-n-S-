import mongoose from "mongoose";

const tonGiaoSchema = new mongoose.Schema(
  {
    ma_ton_giao: {
      type: String,
      unique: true,
    },
    ten_ton_giao: {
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

export default mongoose.model("TonGiao", tonGiaoSchema);
