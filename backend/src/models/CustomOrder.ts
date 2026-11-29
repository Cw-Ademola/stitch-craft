import mongoose, { Schema, Document, Types } from "mongoose";

export interface ICustomOrder extends Document {
  customerId?: Types.ObjectId;

  customerName: string;
  email: string;
  phone: string;
  gender?: "Male" | "Female";

  service:
    | "Bespoke Suit"
    | "Kaftan attire"
    | "Agbada"
    | "Corporate Wear"
    | "Wedding attire"
    | "Evening Dress"
    | "Custom design";

  description: string;
  occasion?: string;
  fit?: string;
  fabricPreference?: string;
  color?: string;
  budget?: string;
  preferredDeliveryDate?: Date;

  measurements?: {
    chest?: number;
    waist?: number;
    hips?: number;
    shoulder?: number;
    sleeve?: number;
    trouserLength?: number;
    height?: number;
    weight?: number;
  };

  designPreferences?: {
    collar?: string;
    sleeveStyle?: string;
    pocketStyle?: string;
    embroidery?: string;
  };

  measurementId?: Types.ObjectId;
  referenceImages: string[];

  status:
    | "pending"
    | "reviewed"
    | "quoted"
    | "approved"
    | "in_progress"
    | "completed"
    | "cancelled";

  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const customOrderSchema = new Schema<ICustomOrder>(
  {
    // CUSTOMER ACCOUNT REFERENCE
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      index: true,
    },

    // PERSONAL INFORMATION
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

    gender: {
      type: String,
      enum: ["Male", "Female"],
    },

    // GARMENT DETAILS
    service: {
      type: String,
      required: [true, "Please select an outfit type"],
      enum: [
        "Bespoke Suit",
        "Kaftan attire",
        "Agbada",
        "Corporate Wear",
        "Wedding attire",
        "Evening Dress",
        "Custom design",
      ],
    },

    description: {
      type: String,
      required: [true, "Order description is required"],
      trim: true,
    },

    occasion: { type: String, trim: true, default: "" },
    fit: { type: String, trim: true, default: "" },
    fabricPreference: { type: String, trim: true, default: "" },
    color: { type: String, trim: true, default: "" },
    budget: { type: String, trim: true, default: "" },

    preferredDeliveryDate: {
      type: Date,
    },

    // BODY MEASUREMENTS
    measurements: {
      chest: Number,
      waist: Number,
      hips: Number,
      shoulder: Number,
      sleeve: Number,
      trouserLength: Number,
      height: Number,
      weight: Number,
    },

    // DESIGN PREFERENCES
    designPreferences: {
      collar: { type: String, trim: true, default: "" },
      sleeveStyle: { type: String, trim: true, default: "" },
      pocketStyle: { type: String, trim: true, default: "" },
      embroidery: { type: String, trim: true, default: "" },
    },

    // OPTIONAL SAVED MEASUREMENT RECORD
    measurementId: {
      type: Schema.Types.ObjectId,
      ref: "Measurement",
    },

    // CLOUDINARY IMAGE URLS
    referenceImages: {
      type: [String],
      default: [],
    },

    // ORDER STATUS
    status: {
      type: String,
      enum: [
        "pending",
        "reviewed",
        "quoted",
        "approved",
        "in_progress",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    // ADDITIONAL NOTES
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

const CustomOrder = mongoose.model<ICustomOrder>(
  "CustomOrder",
  customOrderSchema
);

export default CustomOrder;
