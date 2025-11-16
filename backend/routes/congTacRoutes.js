import express from "express";
import {
  getCongTacs,
  getCongTac,
  createCongTac,
  updateCongTac,
  deleteCongTac,
} from "../controllers/congTacController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router.route("/").get(protect, getCongTacs).post(protect, admin, createCongTac);

router
  .route("/:id")
  .get(protect, getCongTac)
  .put(protect, admin, updateCongTac)
  .delete(protect, admin, deleteCongTac);

export default router;
