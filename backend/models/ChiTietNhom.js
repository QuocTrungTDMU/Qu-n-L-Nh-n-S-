import mongoose from "mongoose";

const chiTietNhomSchema = new mongoose.Schema(
  {
    nhom_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Nhom",
      required: true,
    },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: true,
    },
    ngay_them: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate entries
chiTietNhomSchema.index({ nhom_id: 1, nhan_vien_id: 1 }, { unique: true });

export default mongoose.model("ChiTietNhom", chiTietNhomSchema);
