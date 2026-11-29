
import { Router } from "express";

import {
  createCustomOrder,
  createMyCustomOrder,
  getAllCustomOrders,
  getMyCustomOrders,
  getCustomOrderById,
  getMyCustomOrderById,
  updateCustomOrder,
  updateCustomOrderStatus,
  deleteCustomOrder,
} from "../controllers/customOrderController.js";

import { authenticateCustomer } from "../middleware/customerAuth.js";
import { authenticateAdmin } from "../middleware/adminAuth.js";

const router = Router();

// =====================================
// CUSTOMER ROUTES
// =====================================

router.post("/my", authenticateCustomer, createMyCustomOrder);

router.get("/my", authenticateCustomer, getMyCustomOrders);

router.get("/my/:id", authenticateCustomer, getMyCustomOrderById);

// =====================================
// ADMIN ROUTES
// All routes require approved admin login.
// =====================================

router.post("/", authenticateAdmin, createCustomOrder);

router.get("/", authenticateAdmin, getAllCustomOrders);

router.get("/:id", authenticateAdmin, getCustomOrderById);

router.patch("/:id", authenticateAdmin, updateCustomOrder);

router.patch("/:id/status", authenticateAdmin, updateCustomOrderStatus);

router.delete("/:id", authenticateAdmin, deleteCustomOrder);

export default router;
