import express from "express";
import {
  getPhongBans,
  getChucVus,
  getTrinhDos,
  getChuyenMons,
  getBangCaps,
  getLoaiNVs,
  getHonNhans,
  getQuocTichs,
  getTonGiaos,
  getDanTocs,
} from "../controllers/lookupController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All lookup routes are protected
router.get("/phongban", protect, getPhongBans);
router.get("/chucvu", protect, getChucVus);
router.get("/trinhdo", protect, getTrinhDos);
router.get("/chuyenmon", protect, getChuyenMons);
router.get("/bangcap", protect, getBangCaps);
router.get("/loainv", protect, getLoaiNVs);
router.get("/honnhan", protect, getHonNhans);
router.get("/quoctich", protect, getQuocTichs);
router.get("/tongiao", protect, getTonGiaos);
router.get("/dantoc", protect, getDanTocs);

export default router;
