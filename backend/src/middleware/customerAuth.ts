import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import Customer from "../models/Customer.js";

export const authenticateCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    // Check whether the token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    const token = authHeader.split(" ")[1];

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      res.status(500).json({
        success: false,
        message: "Authentication configuration error.",
      });
      return;
    }

    // Verify the JWT token
    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      !decoded.sub ||
      decoded.accountType !== "customer"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    // Find the customer in MongoDB
    const customer = await Customer.findById(decoded.sub);

    if (!customer || !customer.isActive) {
      res.status(401).json({
        success: false,
        message: "Customer account not found or inactive.",
      });
      return;
    }

    // Attach customer information to the request
    req.customer = customer;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired login session. Please log in again.",
    });
  }
};
