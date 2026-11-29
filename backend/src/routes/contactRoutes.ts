
import { Router } from "express";

import {
  createContactMessage,
  getAllContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  deleteContactMessage,
} from "../controllers/contactController.js";

import { authenticateAdmin } from "../middleware/adminAuth.js";

const router = Router();

// ==========================================
// PUBLIC ROUTE
// Customers and visitors can send messages.
// ==========================================

router.post("/", createContactMessage);

// ==========================================
// ADMIN ROUTES
// Only approved administrators can manage
// contact messages.
// ==========================================

router.get("/", authenticateAdmin, getAllContactMessages);

router.get("/:id", authenticateAdmin, getContactMessageById);

router.patch(
  "/:id/status",
  authenticateAdmin,
  updateContactMessageStatus
);

router.delete("/:id", authenticateAdmin, deleteContactMessage);

export default router;
