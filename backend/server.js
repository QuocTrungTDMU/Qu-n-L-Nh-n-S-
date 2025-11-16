import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/database.js";

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());

// Static folder for uploads
app.use("/uploads", express.static("uploads"));

// Routes
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Qu Lý Nhân Sự API Server",
    version: "1.0.0",
  });
});

// Import routes
import authRoutes from "./routes/auth.js";
import nhanvienRoutes from "./routes/nhanvien.js";
import dashboardRoutes from "./routes/dashboard.js";
import lookupRoutes from "./routes/lookup.js";
import taikhoanRoutes from "./routes/taikhoan.js";
import phongbanRoutes from "./routes/phongban.js";
import chucvuRoutes from "./routes/chucvu.js";
import trinhdoRoutes from "./routes/trinhdo.js";
import chuyenmonRoutes from "./routes/chuyenmon.js";
import bangcapRoutes from "./routes/bangcap.js";
import loainhanvienRoutes from "./routes/loainhanvien.js";
import luongRoutes from "./routes/luong.js";
import congTacRoutes from "./routes/congTacRoutes.js";
import nhomRoutes from "./routes/nhomRoutes.js";
import loaiKhenThuongRoutes from "./routes/loaiKhenThuongRoutes.js";
import khenThuongRoutes from "./routes/khenThuongRoutes.js";
import kyLuatRoutes from "./routes/kyLuatRoutes.js";

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/nhanvien", nhanvienRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/lookup", lookupRoutes);
app.use("/api/taikhoan", taikhoanRoutes);
app.use("/api/phongban", phongbanRoutes);
app.use("/api/chucvu", chucvuRoutes);
app.use("/api/trinhdo", trinhdoRoutes);
app.use("/api/chuyenmon", chuyenmonRoutes);
app.use("/api/bangcap", bangcapRoutes);
app.use("/api/loainhanvien", loainhanvienRoutes);
app.use("/api/luong", luongRoutes);
app.use("/api/loai-khen-thuong", loaiKhenThuongRoutes);
app.use("/api/khen-thuong", khenThuongRoutes);
app.use("/api/ky-luat", kyLuatRoutes);
app.use("/api/congtac", congTacRoutes);
app.use("/api/nhom", nhomRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || "Server Error",
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`❌ Error: ${err.message}`);
  server.close(() => process.exit(1));
});
