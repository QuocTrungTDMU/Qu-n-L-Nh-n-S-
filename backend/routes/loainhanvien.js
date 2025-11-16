import express from "express";
import { protect, admin } from "../middleware/auth.js";
import {
  getLoaiNhanViens,
  getLoaiNhanVien,
  createLoaiNhanVien,
  updateLoaiNhanVien,
  deleteLoaiNhanVien,
} from "../controllers/loainhanvienController.js";

const router = express.Router();

// Get all loai nhan vien (with search and pagination)
router.get("/", protect, getLoaiNhanViens);

// Create loai nhan vien (admin only)
router.post("/", protect, admin, createLoaiNhanVien);

// Get single loai nhan vien
router.get("/:id", protect, getLoaiNhanVien);

// Update loai nhan vien (admin only)
router.put("/:id", protect, admin, updateLoaiNhanVien);

// Delete loai nhan vien (admin only)
router.delete("/:id", protect, admin, deleteLoaiNhanVien);

export default router;
