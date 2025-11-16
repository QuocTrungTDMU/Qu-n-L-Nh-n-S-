import mongoose from "mongoose";

const phongBanSchema = new mongoose.Schema(
  {
    ma_phong_ban: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    ten_phong_ban: {
      type: String,
      required: [true, "Vui lòng nhập tên phòng ban"],
      trim: true,
    },
    ghi_chu: {
      type: String,
      trim: true,
    },
    nguoi_tao: {
      type: String,
      trim: true,
    },
    ngay_tao: {
      type: Date,
      default: Date.now,
    },
    nguoi_sua: {
      type: String,
      trim: true,
    },
    ngay_sua: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const PhongBan = mongoose.model("PhongBan", phongBanSchema);

export default PhongBan;
