import express from "express";
import { protect, admin } from "../middleware/auth.js";
import {
  getTrinhDos,
  getTrinhDo,
  createTrinhDo,
  updateTrinhDo,
  deleteTrinhDo,
} from "../controllers/trinhdoController.js";

const router = express.Router();

// Get all trinh do with pagination
router.get("/", protect, getTrinhDos);

// Create trinh do (admin only)
router.post("/", protect, admin, createTrinhDo);

// Get single trinh do
router.get("/:id", protect, getTrinhDo);

// Update trinh do (admin only)
router.put("/:id", protect, admin, updateTrinhDo);

// Delete trinh do (admin only)
router.delete("/:id", protect, admin, deleteTrinhDo);

export default router;
