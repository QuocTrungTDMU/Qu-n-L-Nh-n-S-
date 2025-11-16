import express from "express";
import { protect, admin } from "../middleware/auth.js";
import {
  getBangCaps,
  getBangCap,
  createBangCap,
  updateBangCap,
  deleteBangCap,
} from "../controllers/bangcapController.js";

const router = express.Router();

// Get all bang cap (with search and pagination)
router.get("/", protect, getBangCaps);

// Create bang cap (admin only)
router.post("/", protect, admin, createBangCap);

// Get single bang cap
router.get("/:id", protect, getBangCap);

// Update bang cap (admin only)
router.put("/:id", protect, admin, updateBangCap);

// Delete bang cap (admin only)
router.delete("/:id", protect, admin, deleteBangCap);

export default router;
