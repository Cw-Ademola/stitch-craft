
import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAppointment extends Document {
  customerId?: Types.ObjectId;

  name: string;
  email: string;
  phone: string;
  service: string;
  appointmentDate: Date;
  message?: string;

  status: "pending" | "confirmed" | "cancelled" | "completed";

  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    // CUSTOMER ACCOUNT REFERENCE
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    service: {
      type: String,
      required: true,
      trim: true,
    },

    appointmentDate: {
      type: Date,
      required: true,
    },

    message: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const Appointment = mongoose.model<IAppointment>(
  "Appointment",
  appointmentSchema
);

export default Appointment;
