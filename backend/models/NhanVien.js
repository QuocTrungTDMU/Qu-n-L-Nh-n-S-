import mongoose from "mongoose";

const nhanVienSchema = new mongoose.Schema(
  {
    ma_nv: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    hinh_anh: {
      type: String,
      default: "demo-3x4.jpg",
    },
    ten_nv: {
      type: String,
      required: [true, "Vui lòng nhập tên nhân viên"],
      trim: true,
    },
    biet_danh: {
      type: String,
      trim: true,
    },
    gioi_tinh: {
      type: Number,
      required: true,
      enum: [0, 1], // 0: Nữ, 1: Nam
    },
    ngay_sinh: {
      type: Date,
      required: true,
    },
    noi_sinh: {
      type: String,
      trim: true,
    },
    hon_nhan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TinhTrangHonNhan",
    },
    so_cmnd: {
      type: String,
      trim: true,
    },
    noi_cap_cmnd: {
      type: String,
      trim: true,
    },
    ngay_cap_cmnd: {
      type: Date,
    },
    nguyen_quan: {
      type: String,
      trim: true,
    },
    quoc_tich_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuocTich",
    },
    ton_giao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TonGiao",
    },
    dan_toc_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DanToc",
    },
    ho_khau: {
      type: String,
      trim: true,
    },
    tam_tru: {
      type: String,
      trim: true,
    },
    loai_nv_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoaiNhanVien",
    },
    trinh_do_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TrinhDo",
    },
    chuyen_mon_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ChuyenMon",
    },
    bang_cap_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BangCap",
    },
    phong_ban_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PhongBan",
      required: true,
    },
    chuc_vu_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ChucVu",
      required: true,
    },
    trang_thai: {
      type: Number,
      default: 1, // 0: Nghỉ việc, 1: Đang làm
      enum: [0, 1],
    },
    nguoi_tao_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    ngay_tao: {
      type: Date,
      default: Date.now,
    },
    nguoi_sua_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TaiKhoan",
    },
    ngay_sua: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
nhanVienSchema.index({ ma_nv: 1 });
nhanVienSchema.index({ ten_nv: "text" });
nhanVienSchema.index({ trang_thai: 1 });

const NhanVien = mongoose.model("NhanVien", nhanVienSchema);

export default NhanVien;
