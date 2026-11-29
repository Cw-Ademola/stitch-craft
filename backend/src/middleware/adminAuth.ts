import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";

interface AdminTokenPayload {
  sub: string;
  accountType: string;
  role: string;
}

export const authenticateAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    const token = authorization.split(" ")[1];

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const decoded = jwt.verify(token, secret) as AdminTokenPayload;

    if (decoded.accountType !== "admin" || !decoded.sub) {
      res.status(403).json({
        success: false,
        message: "Invalid administrator access.",
      });
      return;
    }

    const admin = await Admin.findById(decoded.sub);

    if (!admin) {
      res.status(401).json({
        success: false,
        message: "Administrator account not found.",
      });
      return;
    }

    if (admin.status !== "approved" || !admin.isActive) {
      res.status(403).json({
        success: false,
        message: "Your administrator account is not active or approved.",
      });
      return;
    }

    req.admin = admin;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please log in again.",
      });
      return;
    }

    console.error("Admin authentication error:", error);

    res.status(500).json({
      success: false,
      message: "Administrator authentication failed.",
    });
  }
};

// Only Super Admins can access protected management actions
export const requireSuperAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.admin || req.admin.role !== "super_admin") {
    res.status(403).json({
      success: false,
      message: "Super Admin permission required.",
    });
    return;
  }

  next();
};
