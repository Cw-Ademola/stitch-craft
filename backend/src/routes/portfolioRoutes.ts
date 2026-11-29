import { Router } from "express";

import {
  createPortfolio,
  getAllPortfolio,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio,
} from "../controllers/portfolioController.js";

import { authenticateAdmin } from "../middleware/adminAuth.js";

const router = Router();

// ==========================================
// PUBLIC ROUTES
// Anyone can view published portfolio items.
// ==========================================

router.get("/", getAllPortfolio);

router.get("/:id", getPortfolioById);

// ==========================================
// ADMIN ROUTES
// Only approved administrators can manage
// portfolio items.
// ==========================================

router.post("/", authenticateAdmin, createPortfolio);

router.patch("/:id", authenticateAdmin, updatePortfolio);

router.delete("/:id", authenticateAdmin, deletePortfolio);

export default router;
