
import { Router } from "express";

import {
  createReview,
  getAllReviews,
  getReviewById,
  updateReviewApproval,
  deleteReview,
} from "../controllers/reviewController.js";

import { authenticateAdmin } from "../middleware/adminAuth.js";

const router = Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Customers can submit reviews
router.post("/", createReview);

// Anyone can view approved reviews
router.get("/", getAllReviews);

router.get("/:id", getReviewById);

// ==========================================
// ADMIN ROUTES
// Only approved administrators can manage reviews.
// ==========================================

// Approve or reject a review
router.patch(
  "/:id/approval",
  authenticateAdmin,
  updateReviewApproval
);

// Delete a review
router.delete(
  "/:id",
  authenticateAdmin,
  deleteReview
);

export default router;
