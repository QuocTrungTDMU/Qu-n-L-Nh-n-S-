import mongoose from "mongoose";

const bangCapSchema = new mongoose.Schema(
  {
    ma_bang_cap: {
      type: String,
      required: true,
      unique: true,
    },
    ten_bang_cap: {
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

export default mongoose.model("BangCap", bangCapSchema);
