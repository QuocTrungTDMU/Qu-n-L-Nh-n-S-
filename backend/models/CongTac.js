import mongoose from "mongoose";

const congTacSchema = new mongoose.Schema(
  {
    ma_cong_tac: {
      type: String,
      required: true,
      unique: true,
    },
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: true,
    },
    ngay_bat_dau: {
      type: Date,
      required: true,
    },
    ngay_ket_thuc: {
      type: Date,
      required: true,
    },
    dia_diem: {
      type: String,
      required: true,
    },
    muc_dich: {
      type: String,
      required: true,
    },
    ghi_chu: {
      type: String,
      default: "",
    },
    trang_thai: {
      type: Number,
      default: 1, // 1: Đang công tác, 0: Đã kết thúc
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
congTacSchema.index({ nhan_vien_id: 1 });
congTacSchema.index({ ngay_bat_dau: 1, ngay_ket_thuc: 1 });
congTacSchema.index({ trang_thai: 1 });

export default mongoose.model("CongTac", congTacSchema);
