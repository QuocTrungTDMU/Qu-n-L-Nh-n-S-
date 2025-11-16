import express from "express";
import {
  getKhenThuongs,
  getKhenThuong,
  createKhenThuong,
  updateKhenThuong,
  deleteKhenThuong,
} from "../controllers/khenThuongController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router
  .route("/")
  .get(protect, getKhenThuongs)
  .post(protect, admin, createKhenThuong);

router
  .route("/:id")
  .get(protect, getKhenThuong)
  .put(protect, admin, updateKhenThuong)
  .delete(protect, admin, deleteKhenThuong);

export default router;
