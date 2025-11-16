import mongoose from "mongoose";

const khenThuongKyLuatSchema = new mongoose.Schema(
  {
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: true,
    },
    loai_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoaiKhenThuongKyLuat",
      required: true,
    },
    ma_ktkl: String,
    so_quyet_dinh: String,
    ngay_quyet_dinh: Date,
    hinh_thuc: {
      type: Number, // 1: Khen thưởng, 2: Kỷ luật
      required: true,
    },
    ly_do: String,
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

export default mongoose.model("KhenThuongKyLuat", khenThuongKyLuatSchema);
