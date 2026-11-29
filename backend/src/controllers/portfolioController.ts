import { Request, Response } from "express";
import mongoose from "mongoose";

import Portfolio from "../models/Portfolio.js";

const allowedCategories = [
  "Bespoke suit",
  "Kaftan",
  "Wedding attire",
  "Traditional attire",
  "Other",
] as const;

// CREATE PORTFOLIO ITEM
export const createPortfolio = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, description, category, images, featured, isPublished } =
      req.body;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      !title.trim() ||
      !description.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a title, description and category.",
      });
      return;
    }

    if (
      !allowedCategories.includes(
        category as (typeof allowedCategories)[number]
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid portfolio category.",
      });
      return;
    }

    if (
      !Array.isArray(images) ||
      images.length === 0 ||
      !images.every(
        (image) => typeof image === "string" && image.trim().length > 0
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide at least one valid image URL.",
      });
      return;
    }

    if (
      featured !== undefined &&
      typeof featured !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "Featured must be true or false.",
      });
      return;
    }

    if (
      isPublished !== undefined &&
      typeof isPublished !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "Published status must be true or false.",
      });
      return;
    }
    
    const portfolio = await Portfolio.create({
  title: title.trim(),
  description: description.trim(),
  category: category as
    | "Bespoke suit"
    | "Kaftan"
    | "Wedding attire"
    | "Traditional attire"
    | "Other",
  images: (images as string[]).map((image) => image.trim()),
  featured,
  isPublished,
});

res.status(201).json({
  success: true,
  message: "Portfolio item created successfully.",
  data: portfolio,
});
  } catch (error) {
    console.error("Create portfolio error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create portfolio item.",
    });
  }
};

// GET ALL PUBLISHED PORTFOLIO ITEMS
export const getAllPortfolio = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const portfolio = await Portfolio.find({
      isPublished: true,
    }).sort({
      featured: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: portfolio.length,
      data: portfolio,
    });
  } catch (error) {
    console.error("Get portfolio error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve portfolio items.",
    });
  }
};

// GET SINGLE PORTFOLIO ITEM
export const getPortfolioById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid portfolio ID.",
      });
      return;
    }

    const portfolio = await Portfolio.findOne({
      _id: id,
      isPublished: true,
    });

    if (!portfolio) {
      res.status(404).json({
        success: false,
        message: "Portfolio item not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: portfolio,
    });
  } catch (error) {
    console.error("Get portfolio item error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve portfolio item.",
    });
  }
};

// UPDATE PORTFOLIO ITEM
export const updatePortfolio = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid portfolio ID.",
      });
      return;
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "images",
      "featured",
      "isPublished",
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid update fields provided.",
      });
      return;
    }

    if (
      updateData.category !== undefined &&
      (typeof updateData.category !== "string" ||
        !allowedCategories.includes(
          updateData.category as (typeof allowedCategories)[number]
        ))
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid portfolio category.",
      });
      return;
    }

    if (
      updateData.images !== undefined &&
      (!Array.isArray(updateData.images) ||
        updateData.images.length === 0 ||
        !updateData.images.every(
          (image) => typeof image === "string" && image.trim().length > 0
        ))
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide at least one valid image URL.",
      });
      return;
    }

    const portfolio = await Portfolio.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!portfolio) {
      res.status(404).json({
        success: false,
        message: "Portfolio item not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Portfolio item updated successfully.",
      data: portfolio,
    });
  } catch (error) {
    console.error("Update portfolio error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update portfolio item.",
    });
  }
};

// DELETE PORTFOLIO ITEM
export const deletePortfolio = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid portfolio ID.",
      });
      return;
    }

    const portfolio = await Portfolio.findByIdAndDelete(id);

    if (!portfolio) {
      res.status(404).json({
        success: false,
        message: "Portfolio item not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Portfolio item deleted successfully.",
    });
  } catch (error) {
    console.error("Delete portfolio error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete portfolio item.",
    });
  }
};
