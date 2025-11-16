import express from "express";
import {
  getLuongs,
  getLuong,
  calculateSalary,
  updateLuong,
  deleteLuong,
  getStats,
  exportToExcel,
} from "../controllers/luongController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// Export route
router.get("/export", protect, exportToExcel);

// Statistics route
router.get("/stats", protect, getStats);

// Calculate salary
router.post("/calculate", protect, admin, calculateSalary);

// CRUD routes
router.route("/").get(protect, getLuongs);

router
  .route("/:id")
  .get(protect, getLuong)
  .put(protect, admin, updateLuong)
  .delete(protect, admin, deleteLuong);

export default router;
