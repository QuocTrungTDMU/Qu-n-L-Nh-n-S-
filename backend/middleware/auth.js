import jwt from "jsonwebtoken";
import TaiKhoan from "../models/TaiKhoan.js";

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // Check if token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Không có quyền truy cập, vui lòng đăng nhập",
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    req.user = await TaiKhoan.findById(decoded.id).select("-mat_khau");

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    next();
  } catch (error) {
    console.error("Token verification error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Token không hợp lệ hoặc đã hết hạn",
    });
  }
};

// Admin middleware
export const admin = (req, res, next) => {
  if (req.user && req.user.quyen === 1) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: "Không có quyền admin",
    });
  }
};
