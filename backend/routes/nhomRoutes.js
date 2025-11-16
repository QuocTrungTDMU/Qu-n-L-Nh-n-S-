import express from "express";
import {
  getNhoms,
  getNhom,
  getNhomEmployees,
  createNhom,
  updateNhom,
  deleteNhom,
  addEmployeeToNhom,
  removeEmployeeFromNhom,
} from "../controllers/nhomController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

router.route("/").get(protect, getNhoms).post(protect, admin, createNhom);

router
  .route("/:id")
  .get(protect, getNhom)
  .put(protect, admin, updateNhom)
  .delete(protect, admin, deleteNhom);

router
  .route("/:id/nhanvien")
  .get(protect, getNhomEmployees)
  .post(protect, admin, addEmployeeToNhom);

router
  .route("/:id/nhanvien/:employeeId")
  .delete(protect, admin, removeEmployeeFromNhom);

export default router;
