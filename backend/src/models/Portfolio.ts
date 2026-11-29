import mongoose, { Schema, Document } from "mongoose";

export interface IPortfolio extends Document {
  title: string;
  description: string;
  category:
    | "Bespoke suit"
    | "Kaftan"
    | "Wedding attire"
    | "Traditional attire"
    | "Other";
  images: string[];
  featured: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const portfolioSchema = new Schema<IPortfolio>(
  {
    title: {
      type: String,
      required: [true, "Portfolio title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Portfolio description is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Portfolio category is required"],
      enum: [
        "Bespoke suit",
        "Kaftan",
        "Wedding attire",
        "Traditional attire",
        "Other",
      ],
    },

    images: {
      type: [String],
      required: [true, "At least one portfolio image is required"],
      validate: {
        validator: (images: string[]) => images.length > 0,
        message: "A portfolio item must have at least one image.",
      },
    },

    featured: {
      type: Boolean,
      default: false,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Portfolio = mongoose.model<IPortfolio>(
  "Portfolio",
  portfolioSchema
);

export default Portfolio;
