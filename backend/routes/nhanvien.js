import express from "express";
import {
  getNhanViens,
  getNhanVien,
  createNhanVien,
  updateNhanVien,
  deleteNhanVien,
  getStats,
} from "../controllers/nhanvienController.js";
import { protect, admin } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// Statistics route
router.get("/stats", protect, getStats);

// CRUD routes
router
  .route("/")
  .get(protect, getNhanViens)
  .post(protect, admin, upload.single("hinh_anh"), createNhanVien);

router
  .route("/:id")
  .get(protect, getNhanVien)
  .put(protect, admin, upload.single("hinh_anh"), updateNhanVien)
  .delete(protect, admin, deleteNhanVien);

export default router;
