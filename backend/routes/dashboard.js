import express from "express";
import {
  getDashboardStats,
  getDashboardPhongBan,
  getDashboardChucVu,
  getDashboardLuongThang,
} from "../controllers/dashboardController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Dashboard routes
router.get("/stats", protect, getDashboardStats);
router.get("/phongban", protect, getDashboardPhongBan);
router.get("/chucvu", protect, getDashboardChucVu);
router.get("/luong-thang", protect, getDashboardLuongThang);

export default router;
