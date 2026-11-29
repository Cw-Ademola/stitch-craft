
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Customer from "../models/Customer.js";

const generateToken = (customerId: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    {
      sub: customerId,
      accountType: "customer",
    },
    secret,
    {
      expiresIn: "7d",
    }
  );
};

// CUSTOMER REGISTRATION
export const registerCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { fullName, email, phone, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password) {
      res.status(400).json({
        success: false,
        message: "Full name, email and password are required.",
      });
      return;
    }

    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingCustomer = await Customer.findOne({
      email: normalizedEmail,
    });

    if (existingCustomer) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const customer = await Customer.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: typeof phone === "string" ? phone.trim() : undefined,
      password: hashedPassword,
    });

    const token = generateToken(customer._id.toString());

    res.status(201).json({
      success: true,
      message: "Your account has been created successfully.",
      token,
      customer: {
        id: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.createdAt,
      },
    });
  } catch (error) {
    console.error("Customer registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create your account.",
    });
  }
};

// CUSTOMER LOGIN
export const loginCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid login details.",
      });
      return;
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!customer) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    if (!customer.isActive) {
      res.status(403).json({
        success: false,
        message: "Your account is currently inactive.",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(
      password,
      customer.password
    );

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    const token = generateToken(customer._id.toString());

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      customer: {
        id: customer._id,
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.createdAt,
      },
    });
  } catch (error) {
    console.error("Customer login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log in.",
    });
  }
};


// GET LOGGED-IN CUSTOMER PROFILE
export const getCurrentCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "You are not authenticated.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      customer: {
        id: req.customer._id,
        fullName: req.customer.fullName,
        email: req.customer.email,
        phone: req.customer.phone,
        createdAt: req.customer.createdAt,
        updatedAt: req.customer.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get customer profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve customer profile.",
    });
  }
};


// UPDATE CUSTOMER PROFILE
export const updateCustomerProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "You are not authenticated.",
      });
      return;
    }

    const { fullName, phone } = req.body;

    if (
      fullName !== undefined &&
      (typeof fullName !== "string" || !fullName.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid full name.",
      });
      return;
    }

    if (phone !== undefined && typeof phone !== "string") {
      res.status(400).json({
        success: false,
        message: "Please provide a valid phone number.",
      });
      return;
    }

    if (fullName !== undefined) {
      req.customer.fullName = fullName.trim();
    }

    if (phone !== undefined) {
      req.customer.phone = phone.trim();
    }

    await req.customer.save();

    res.status(200).json({
      success: true,
      message: "Your profile has been updated successfully.",
      customer: {
        id: req.customer._id,
        fullName: req.customer.fullName,
        email: req.customer.email,
        phone: req.customer.phone,
        updatedAt: req.customer.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update customer profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update your profile.",
    });
  }
};


// CHANGE CUSTOMER PASSWORD
export const changeCustomerPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "You are not authenticated.",
      });
      return;
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      res.status(400).json({
        success: false,
        message: "All password fields are required.",
      });
      return;
    }

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid password information.",
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: "Your new password must contain at least 8 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      res.status(400).json({
        success: false,
        message: "New password and confirmation do not match.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      res.status(400).json({
        success: false,
        message: "Your new password must be different from your current password.",
      });
      return;
    }

    // Retrieve the customer's password from MongoDB
    const customer = await Customer.findById(req.customer._id).select("+password");

    if (!customer || !customer.isActive) {
      res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
      return;
    }

    // Verify current password
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      customer.password
    );

    if (!passwordMatches) {
      res.status(400).json({
        success: false,
        message: "Your current password is incorrect.",
      });
      return;
    }

    // Hash and save new password
    customer.password = await bcrypt.hash(newPassword, 12);

    await customer.save();

    res.status(200).json({
      success: true,
      message: "Your password has been changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change customer password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change your password.",
    });
  }
};
