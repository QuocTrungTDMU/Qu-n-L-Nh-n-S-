import express from "express";
import {
  getLoaiKhenThuongs,
  getLoaiKhenThuong,
  createLoaiKhenThuong,
  updateLoaiKhenThuong,
  deleteLoaiKhenThuong,
} from "../controllers/loaiKhenThuongController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router
  .route("/")
  .get(protect, getLoaiKhenThuongs)
  .post(protect, admin, createLoaiKhenThuong);

router
  .route("/:id")
  .get(protect, getLoaiKhenThuong)
  .put(protect, admin, updateLoaiKhenThuong)
  .delete(protect, admin, deleteLoaiKhenThuong);

export default router;
