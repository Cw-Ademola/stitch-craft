import { Router } from "express";

import {
  registerCustomer,
  loginCustomer,
  getCurrentCustomer,
  updateCustomerProfile,
  changeCustomerPassword,
} from "../controllers/customerAuthController.js";

import { authenticateCustomer } from "../middleware/customerAuth.js";

const router = Router();

router.post("/register", registerCustomer);

router.post("/login", loginCustomer);

router.get("/me", authenticateCustomer, getCurrentCustomer);

router.patch("/me", authenticateCustomer, updateCustomerProfile);

router.patch(
  "/change-password",
  authenticateCustomer,
  changeCustomerPassword
);

export default router;
