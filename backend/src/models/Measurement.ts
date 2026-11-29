import mongoose, { Schema, Document, Types } from "mongoose";

export interface IMeasurement extends Document {
  customerId?: Types.ObjectId;

  customerName: string;
  email: string;
  phone: string;

  measurements: {
    shoulder?: number;
    chest?: number;
    waist?: number;
    hips?: number;
    neck?: number;
    sleeveLength?: number;
    armhole?: number;
    wrist?: number;
    shirtLength?: number;
    trouserWaist?: number;
    thigh?: number;
    knee?: number;
    trouserLength?: number;
    inseam?: number;
    ankle?: number;
  };

  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const measurementSchema = new Schema<IMeasurement>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      index: true,
    },

    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    measurements: {
      shoulder: { type: Number, min: 0 },
      chest: { type: Number, min: 0 },
      waist: { type: Number, min: 0 },
      hips: { type: Number, min: 0 },
      neck: { type: Number, min: 0 },
      sleeveLength: { type: Number, min: 0 },
      armhole: { type: Number, min: 0 },
      wrist: { type: Number, min: 0 },
      shirtLength: { type: Number, min: 0 },
      trouserWaist: { type: Number, min: 0 },
      thigh: { type: Number, min: 0 },
      knee: { type: Number, min: 0 },
      trouserLength: { type: Number, min: 0 },
      inseam: { type: Number, min: 0 },
      ankle: { type: Number, min: 0 },
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Measurement = mongoose.model<IMeasurement>(
  "Measurement",
  measurementSchema
);

export default Measurement;
