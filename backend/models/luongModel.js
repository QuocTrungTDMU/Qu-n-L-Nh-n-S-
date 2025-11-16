import mongoose from "mongoose";

const luongSchema = new mongoose.Schema(
  {
    nhan_vien_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      required: [true, "Vui lòng chọn nhân viên"],
    },
    ma_luong: {
      type: String,
      required: [true, "Vui lòng nhập mã lương"],
      unique: true,
      uppercase: true,
    },
    luong_ngay: {
      type: Number,
      required: [true, "Vui lòng nhập lương ngày"],
      min: [0, "Lương ngày phải lớn hơn 0"],
    },
    ngay_cong: {
      type: Number,
      required: [true, "Vui lòng nhập số ngày công"],
      min: [0, "Số ngày công không hợp lệ"],
      max: [31, "Số ngày công không được vượt quá 31"],
    },
    luong_thang: {
      type: Number,
      required: [true, "Vui lòng nhập lương tháng"],
      min: [0, "Lương tháng phải lớn hơn 0"],
    },
    phu_cap: {
      type: Number,
      default: 0,
      min: [0, "Phụ cấp không hợp lệ"],
    },
    khoan_nop: {
      type: Number,
      default: 0,
      min: [0, "Khoản nộp không hợp lệ"],
    },
    tam_ung: {
      type: Number,
      default: 0,
      min: [0, "Tạm ứng không hợp lệ"],
    },
    thuc_lanh: {
      type: Number,
      required: [true, "Vui lòng nhập thực lãnh"],
    },
    ngay_cham: {
      type: Date,
      required: [true, "Vui lòng chọn ngày chấm"],
    },
    thang: {
      type: Number,
      required: [true, "Vui lòng nhập tháng"],
      min: [1, "Tháng không hợp lệ"],
      max: [12, "Tháng không hợp lệ"],
    },
    nam: {
      type: Number,
      required: [true, "Vui lòng nhập năm"],
      min: [2000, "Năm không hợp lệ"],
    },
    ghi_chu: {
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
    collection: "luong",
  }
);

// Index cho việc tìm kiếm và filter
luongSchema.index({ nhan_vien_id: 1, thang: 1, nam: 1 });
luongSchema.index({ ma_luong: 1 });
luongSchema.index({ ngay_cham: -1 });

const Luong = mongoose.model("Luong", luongSchema);

export default Luong;
