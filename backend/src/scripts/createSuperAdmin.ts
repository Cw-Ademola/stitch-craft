
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import Admin from "../models/Admin.js";

const rl = readline.createInterface({ input, output });

const createSuperAdmin = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is not configured.");
    }

    await mongoose.connect(mongoUri);

    console.log("\n=== Stitch Craft Super Admin Setup ===\n");

    const existingSuperAdmin = await Admin.findOne({
      role: "super_admin",
    });

    if (existingSuperAdmin) {
      console.log("A Super Admin account already exists.");
      return;
    }

    const fullName = (
      await rl.question("Full name: ")
    ).trim();

    const email = (
      await rl.question("Email address: ")
    ).trim().toLowerCase();

    const password = await rl.question("Password (minimum 8 characters): ");

    if (!fullName || !email || !password) {
      throw new Error("All fields are required.");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    const existingEmail = await Admin.findOne({ email });

    if (existingEmail) {
      throw new Error(
        "This email already belongs to an administrator account."
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await Admin.create({
      fullName,
      email,
      password: hashedPassword,
      role: "super_admin",
      status: "approved",
      isActive: true,
      approvedAt: new Date(),
    });

    console.log("\nSuper Admin account created successfully.");
    console.log("You can now sign in through the admin login page.");
  } catch (error) {
    console.error("\nSuper Admin setup failed:", error);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

createSuperAdmin();
