import express from "express";
import { protect, admin } from "../middleware/auth.js";
import {
  getChuyenMons,
  getChuyenMon,
  createChuyenMon,
  updateChuyenMon,
  deleteChuyenMon,
} from "../controllers/chuyenmonController.js";

const router = express.Router();

// Get all chuyen mon with pagination
router.get("/", protect, getChuyenMons);

// Create chuyen mon (admin only)
router.post("/", protect, admin, createChuyenMon);

// Get single chuyen mon
router.get("/:id", protect, getChuyenMon);

// Update chuyen mon (admin only)
router.put("/:id", protect, admin, updateChuyenMon);

// Delete chuyen mon (admin only)
router.delete("/:id", protect, admin, deleteChuyenMon);

export default router;
