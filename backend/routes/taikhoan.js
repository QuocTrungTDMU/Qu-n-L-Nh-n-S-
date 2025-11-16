import express from "express";
import {
  getTaiKhoans,
  getTaiKhoan,
  createTaiKhoan,
  updateTaiKhoan,
  deleteTaiKhoan,
  getTaiKhoanStats,
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/taikhoanController.js";
import { protect, admin } from "../middleware/auth.js";
import uploadImage from "../middleware/uploadImage.js";

const router = express.Router();

// Public routes
router
  .route("/")
  .get(protect, getTaiKhoans)
  .post(protect, admin, uploadImage.single("hinh_anh"), createTaiKhoan);

router.get("/stats", protect, admin, getTaiKhoanStats);

// Profile routes
router
  .route("/profile/me")
  .get(protect, getProfile)
  .put(protect, uploadImage.single("hinh_anh"), updateProfile);

router.put("/change-password", protect, changePassword);

router
  .route("/:id")
  .get(protect, getTaiKhoan)
  .put(protect, admin, uploadImage.single("hinh_anh"), updateTaiKhoan)
  .delete(protect, admin, deleteTaiKhoan);

export default router;
