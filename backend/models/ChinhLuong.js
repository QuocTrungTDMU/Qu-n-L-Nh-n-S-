import mongoose from "mongoose";

const chinhLuongSchema = new mongoose.Schema(
  {
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: true,
    },
    so_qd: String,
    ngay_ky_ket: Date,
    ngay_dieu_chinh: Date,
    heso_luong_cu: Number,
    heso_luong_moi: Number,
    nguoi_tao_id: mongoose.Schema.Types.ObjectId,
    ngay_tao: Date,
    nguoi_sua_id: mongoose.Schema.Types.ObjectId,
    ngay_sua: Date,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("ChinhLuong", chinhLuongSchema);
