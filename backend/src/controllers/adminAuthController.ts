import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import Admin, { type IAdmin } from "../models/Admin.js";

type AuthenticatedAdminRequest = Request & {
  admin?: IAdmin;
};

const generateAdminToken = (admin: IAdmin): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    {
      sub: admin._id.toString(),
      accountType: "admin",
      role: admin.role,
    },
    secret,
    { expiresIn: "7d" }
  );
};

// Submit an administrator registration request
export const registerAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    if (!fullName || !email || !password || !confirmPassword) {
      res.status(400).json({
        success: false,
        message: "Please provide all required fields.",
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      res.status(409).json({
        success: false,
        message: "An administrator account with this email already exists.",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await Admin.create({
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
      status: "pending",
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message:
        "Registration request submitted. Wait for Super Admin approval.",
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
        status: admin.status,
      },
    });
  } catch (error) {
    console.error("Admin registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit registration request.",
    });
  }
};

// Administrator login
export const loginAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    const admin = await Admin.findOne({
      email: String(email).trim().toLowerCase(),
    }).select("+password");

    if (!admin) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password
    );

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    if (admin.status === "pending") {
      res.status(403).json({
        success: false,
        message: "Your registration is awaiting Super Admin approval.",
      });
      return;
    }

    if (admin.status === "rejected") {
      res.status(403).json({
        success: false,
        message: "Your administrator registration was rejected.",
      });
      return;
    }

    if (!admin.isActive) {
      res.status(403).json({
        success: false,
        message: "This administrator account is inactive.",
      });
      return;
    }

    if (admin.status !== "approved") {
      res.status(403).json({
        success: false,
        message: "This administrator account is not approved.",
      });
      return;
    }

    const token = generateAdminToken(admin);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      admin: {
        id: admin._id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
        status: admin.status,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log in.",
    });
  }
};

// Get the currently logged-in administrator
export const getCurrentAdmin = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.admin) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      admin: {
        id: req.admin._id,
        fullName: req.admin.fullName,
        email: req.admin.email,
        role: req.admin.role,
        status: req.admin.status,
        createdAt: req.admin.createdAt,
      },
    });
  } catch (error) {
    console.error("Get admin profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve administrator profile.",
    });
  }
};

// Change administrator password
export const changeAdminPassword = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!req.admin) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      res.status(400).json({
        success: false,
        message: "Please provide all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      res.status(400).json({
        success: false,
        message: "New passwords do not match.",
      });
      return;
    }

    const admin = await Admin.findById(req.admin._id).select("+password");

    if (!admin) {
      res.status(404).json({
        success: false,
        message: "Administrator account not found.",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      admin.password
    );

    if (!passwordMatches) {
      res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
      return;
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    await admin.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change admin password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change password.",
    });
  }
};

// View pending administrator registration requests
export const getPendingAdmins = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const admins = await Admin.find({ status: "pending" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins,
    });
  } catch (error) {
    console.error("Get pending admins error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve pending requests.",
    });
  }
};

// Approve an administrator registration request
export const approveAdmin = async (
  req: AuthenticatedAdminRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid administrator ID.",
      });
      return;
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      res.status(404).json({
        success: false,
        message: "Administrator not found.",
      });
      return;
    }

    if (admin.status !== "pending") {
      res.status(400).json({
        success: false,
        message: "This request has already been processed.",
      });
      return;
    }

    admin.status = "approved";
    admin.approvedBy = req.admin!._id;
    admin.approvedAt = new Date();

    await admin.save();

    res.status(200).json({
      success: true,
      message: "Administrator approved successfully.",
    });
  } catch (error) {
    console.error("Approve admin error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to approve administrator.",
    });
  }
};

// Reject an administrator registration request
export const rejectAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid administrator ID.",
      });
      return;
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      res.status(404).json({
        success: false,
        message: "Administrator not found.",
      });
      return;
    }

    if (admin.status !== "pending") {
      res.status(400).json({
        success: false,
        message: "This request has already been processed.",
      });
      return;
    }

    admin.status = "rejected";
    await admin.save();

    res.status(200).json({
      success: true,
      message: "Administrator request rejected.",
    });
  } catch (error) {
    console.error("Reject admin error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to reject administrator.",
    });
  }
};
