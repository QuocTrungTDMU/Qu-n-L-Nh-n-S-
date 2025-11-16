import express from "express";
import {
  getKyLuats,
  getKyLuat,
  createKyLuat,
  updateKyLuat,
  deleteKyLuat,
} from "../controllers/kyLuatController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router.route("/").get(protect, getKyLuats).post(protect, admin, createKyLuat);

router
  .route("/:id")
  .get(protect, getKyLuat)
  .put(protect, admin, updateKyLuat)
  .delete(protect, admin, deleteKyLuat);

export default router;
