import mongoose from "mongoose";

const trinhDoSchema = new mongoose.Schema(
  {
    ma_trinh_do: {
      type: String,
      required: true,
      unique: true,
    },
    ten_trinh_do: {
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

export default mongoose.model("TrinhDo", trinhDoSchema);
