import mongoose from "mongoose";

const nhomSchema = new mongoose.Schema(
  {
    ma_nhom: {
      type: String,
      required: true,
      unique: true,
    },
    ten_nhom: {
      type: String,
      required: true,
    },
    mo_ta: {
      type: String,
      default: "",
    },
    nguoi_tao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    nguoi_sua_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
nhomSchema.index({ ten_nhom: 1 });

export default mongoose.model("Nhom", nhomSchema);
