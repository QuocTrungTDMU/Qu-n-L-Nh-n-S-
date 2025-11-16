import mongoose from "mongoose";

const chucVuSchema = new mongoose.Schema(
  {
    ma_chuc_vu: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    ten_chuc_vu: {
      type: String,
      required: [true, "Vui lòng nhập tên chức vụ"],
      trim: true,
    },
    luong_ngay: {
      type: Number,
      required: [true, "Vui lòng nhập lương ngày"],
      min: 0,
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

const ChucVu = mongoose.model("ChucVu", chucVuSchema);

export default ChucVu;
