import express from "express";
import {
  getPhongBans,
  getPhongBan,
  createPhongBan,
  updatePhongBan,
  deletePhongBan,
} from "../controllers/phongbanController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router
  .route("/")
  .get(protect, getPhongBans)
  .post(protect, admin, createPhongBan);

router
  .route("/:id")
  .get(protect, getPhongBan)
  .put(protect, admin, updatePhongBan)
  .delete(protect, admin, deletePhongBan);

export default router;
