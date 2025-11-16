import express from "express";
import { protect, admin } from "../middleware/auth.js";
import {
  getChucVus,
  getChucVu,
  createChucVu,
  updateChucVu,
  deleteChucVu,
} from "../controllers/chucvuController.js";

const router = express.Router();

// Get all chuc vu with pagination
router.get("/", protect, getChucVus);

// Create chuc vu (admin only)
router.post("/", protect, admin, createChucVu);

// Get single chuc vu
router.get("/:id", protect, getChucVu);

// Update chuc vu (admin only)
router.put("/:id", protect, admin, updateChucVu);

// Delete chuc vu (admin only)
router.delete("/:id", protect, admin, deleteChucVu);

export default router;
