
import { Router } from "express";

import {
  createMeasurement,
  getAllMeasurements,
  getMeasurementById,
  updateMeasurement,
  deleteMeasurement,
  createMyMeasurement,
  getMyMeasurements,
  getMyMeasurementById,
  updateMyMeasurement,
  deleteMyMeasurement,
} from "../controllers/measurementController.js";

import { authenticateCustomer } from "../middleware/customerAuth.js";
import { authenticateAdmin } from "../middleware/adminAuth.js";

const router = Router();

// ==========================================
// CUSTOMER ROUTES
// ==========================================

router.post("/my", authenticateCustomer, createMyMeasurement);

router.get("/my", authenticateCustomer, getMyMeasurements);

router.get("/my/:id", authenticateCustomer, getMyMeasurementById);

router.patch("/my/:id", authenticateCustomer, updateMyMeasurement);

router.delete("/my/:id", authenticateCustomer, deleteMyMeasurement);

// ==========================================
// ADMIN ROUTES
// All require approved administrator login.
// ==========================================

router.post("/", authenticateAdmin, createMeasurement);

router.get("/", authenticateAdmin, getAllMeasurements);

router.get("/:id", authenticateAdmin, getMeasurementById);

router.patch("/:id", authenticateAdmin, updateMeasurement);

router.delete("/:id", authenticateAdmin, deleteMeasurement);

export default router;
