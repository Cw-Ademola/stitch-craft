
import { Router } from "express";

import {
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
  updateAppointmentStatus,
  createMyAppointment,
  getMyAppointments,
  getMyAppointmentById,
  cancelMyAppointment,
} from "../controllers/appointmentController.js";

import { getAvailableSlots } from "../controllers/bookingController.js";

import { authenticateCustomer } from "../middleware/customerAuth.js";
import { authenticateAdmin } from "../middleware/adminAuth.js";

const router = Router();

// ============================================
// PUBLIC AVAILABILITY ROUTE
// ============================================

router.get("/availability", getAvailableSlots);

// ============================================
// CUSTOMER APPOINTMENT ROUTES
// ============================================

router.post("/my", authenticateCustomer, createMyAppointment);

router.get("/my", authenticateCustomer, getMyAppointments);

router.get("/my/:id", authenticateCustomer, getMyAppointmentById);

router.patch("/my/:id/cancel", authenticateCustomer, cancelMyAppointment);

// ============================================
// ADMIN APPOINTMENT ROUTES
// All require approved administrator login.
// ============================================

router.get("/", authenticateAdmin, getAllAppointments);

router.get("/:id", authenticateAdmin, getAppointmentById);

router.patch("/:id", authenticateAdmin, updateAppointment);

router.patch("/:id/cancel", authenticateAdmin, cancelAppointment);

router.delete("/:id", authenticateAdmin, deleteAppointment);

router.patch("/:id/status", authenticateAdmin, updateAppointmentStatus);

export default router;
