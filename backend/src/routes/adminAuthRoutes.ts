import { Router } from "express";

import {
  registerAdmin,
  loginAdmin,
  getCurrentAdmin,
  changeAdminPassword,
  getPendingAdmins,
  approveAdmin,
  rejectAdmin,
} from "../controllers/adminAuthController.js";

import {
  authenticateAdmin,
  requireSuperAdmin,
} from "../middleware/adminAuth.js";

const router = Router();

// Public routes
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Logged-in administrator routes
router.get("/me", authenticateAdmin, getCurrentAdmin);
router.patch(
  "/change-password",
  authenticateAdmin,
  changeAdminPassword
);

// Super Admin only
router.get(
  "/pending",
  authenticateAdmin,
  requireSuperAdmin,
  getPendingAdmins
);

router.patch(
  "/approve/:id",
  authenticateAdmin,
  requireSuperAdmin,
  approveAdmin
);

router.patch(
  "/reject/:id",
  authenticateAdmin,
  requireSuperAdmin,
  rejectAdmin
);

export default router;
