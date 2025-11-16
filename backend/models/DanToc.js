import mongoose from "mongoose";

const danTocSchema = new mongoose.Schema(
  {
    ma_dan_toc: {
      type: String,
      unique: true,
    },
    ten_dan_toc: {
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

export default mongoose.model("DanToc", danTocSchema);
