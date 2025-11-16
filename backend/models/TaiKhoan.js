import mongoose from "mongoose";
import crypto from "crypto";

const taiKhoanSchema = new mongoose.Schema(
  {
    ho: {
      type: String,
      required: [true, "Vui lòng nhập họ"],
      trim: true,
    },
    ten: {
      type: String,
      required: [true, "Vui lòng nhập tên"],
      trim: true,
    },
    hinh_anh: {
      type: String,
      default: "admin.png",
    },
    email: {
      type: String,
      required: [true, "Vui lòng nhập email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    mat_khau: {
      type: String,
      required: [true, "Vui lòng nhập mật khẩu"],
      minlength: 6,
      select: false, // Không trả về password khi query
    },
    so_dt: {
      type: String,
      trim: true,
    },
    quyen: {
      type: Number,
      default: 2, // 1: Admin, 2: User
      enum: [1, 2],
    },
    trang_thai: {
      type: Number,
      default: 1, // 0: Inactive, 1: Active
      enum: [0, 1],
    },
    truy_cap: {
      type: Number,
      default: 0,
    },
    ngay_tao: {
      type: Date,
      default: Date.now,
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

// Hash password bằng MD5 trước khi lưu
taiKhoanSchema.pre("save", async function (next) {
  // Skip nếu password không thay đổi HOẶC đã được hash thủ công
  if (!this.isModified("mat_khau") || this._skipPasswordHash) {
    return next();
  }

  // Hash bằng MD5
  this.mat_khau = crypto.createHash("md5").update(this.mat_khau).digest("hex");
  next();
});

// So sánh password với MD5
taiKhoanSchema.methods.matchPassword = async function (enteredPassword) {
  const md5Hash = crypto
    .createHash("md5")
    .update(enteredPassword)
    .digest("hex");
  return this.mat_khau === md5Hash;
};

// Virtual để lấy tên đầy đủ
taiKhoanSchema.virtual("ten_day_du").get(function () {
  return `${this.ho} ${this.ten}`;
});

const TaiKhoan = mongoose.model("TaiKhoan", taiKhoanSchema);

export default TaiKhoan;
