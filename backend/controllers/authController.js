import TaiKhoan from "../models/TaiKhoan.js";
import { generateToken } from "../config/jwt.js";

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, mat_khau } = req.body;

    // Validate
    if (!email || !mat_khau) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    // Check user exists
    const user = await TaiKhoan.findOne({ email }).select("+mat_khau");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    // Check password match (MD5)
    const isMatch = await user.matchPassword(mat_khau);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    // Update access count
    user.truy_cap += 1;
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      token, // Token ở ngoài để Frontend dễ lấy
      data: {
        _id: user._id,
        ho: user.ho,
        ten: user.ten,
        email: user.email,
        quyen: user.quyen,
        hinh_anh: user.hinh_anh,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await TaiKhoan.findById(req.user._id);

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { mat_khau_cu, mat_khau_moi } = req.body;

    const user = await TaiKhoan.findById(req.user._id).select("+mat_khau");

    // Check current password
    const isMatch = await user.matchPassword(mat_khau_cu);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu cũ không đúng",
      });
    }

    // Update password
    user.mat_khau = mat_khau_moi;
    await user.save();

    res.json({
      success: true,
      message: "Đổi mật khẩu thành công",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};
