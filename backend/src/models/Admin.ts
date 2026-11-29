import mongoose, { Schema, Document } from "mongoose";

export type AdminRole = "admin" | "super_admin";

export type AdminStatus = "pending" | "approved" | "rejected";

export interface IAdmin extends Document {
  fullName: string;
  email: string;
  password: string;
  role: AdminRole;
  status: AdminStatus;
  isActive: boolean;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "super_admin"],
      default: "admin",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },

    approvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Admin =
  mongoose.models.Admin ||
  mongoose.model<IAdmin>("Admin", adminSchema);

export default Admin;
