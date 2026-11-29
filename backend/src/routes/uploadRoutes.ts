
import { Router } from "express";

import upload from "../middleware/upload.js";

import {
  uploadImages,
  uploadCustomerDesignImages,
} from "../controllers/uploadController.js";

import { authenticateAdmin } from "../middleware/adminAuth.js";
import { authenticateCustomer } from "../middleware/customerAuth.js";

const router = Router();

// ==========================================
// ADMIN IMAGE UPLOAD
// ==========================================

router.post(
  "/",
  authenticateAdmin,
  upload.array("images", 10),
  uploadImages
);

// ==========================================
// CUSTOMER DESIGN IMAGE UPLOAD
// Customers must be logged in.
// ==========================================

router.post(
  "/customer-design",
  authenticateCustomer,
  upload.array("images", 10),
  uploadCustomerDesignImages
);

export default router;
