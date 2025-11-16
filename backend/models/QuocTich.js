import mongoose from "mongoose";

const quocTichSchema = new mongoose.Schema(
  {
    ma_quoc_tich: {
      type: String,
      unique: true,
    },
    ten_quoc_tich: {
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

export default mongoose.model("QuocTich", quocTichSchema);
