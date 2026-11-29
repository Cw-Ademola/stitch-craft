import { Router } from "express";

import {
  getAvailableSlots,
} from "../controllers/availabilityController.js";

const router = Router();

// GET available appointment slots
router.get("/", getAvailableSlots);

export default router;