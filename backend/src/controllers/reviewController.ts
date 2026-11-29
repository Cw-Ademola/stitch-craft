import { Request, Response } from "express";
import mongoose from "mongoose";

import Review from "../models/Review.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// CREATE CUSTOMER REVIEW
export const createReview = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { customerName, email, rating, comment, service } = req.body;

    if (
      typeof customerName !== "string" ||
      typeof email !== "string" ||
      typeof comment !== "string" ||
      !customerName.trim() ||
      !email.trim() ||
      !comment.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide your name, email and review comment.",
      });
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    if (
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5.",
      });
      return;
    }

    if (
      service !== undefined &&
      typeof service !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Service must be a valid text value.",
      });
      return;
    }

    const review = await Review.create({
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      rating,
      comment: comment.trim(),
      service: typeof service === "string" ? service.trim() : "",
      isApproved: false,
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully. It will appear after approval.",
      data: review,
    });
  } catch (error) {
    console.error("Create review error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit review.",
    });
  }
};

// GET ALL APPROVED REVIEWS
export const getAllReviews = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const reviews = await Review.find({
      isApproved: true,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve reviews.",
    });
  }
};

// GET SINGLE APPROVED REVIEW
export const getReviewById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
      return;
    }

    const review = await Review.findOne({
      _id: id,
      isApproved: true,
    });

    if (!review) {
      res.status(404).json({
        success: false,
        message: "Review not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: review,
    });
  } catch (error) {
    console.error("Get review error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve review.",
    });
  }
};

// APPROVE OR REJECT REVIEW
export const updateReviewApproval = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { isApproved } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
      return;
    }

    if (typeof isApproved !== "boolean") {
      res.status(400).json({
        success: false,
        message: "Approval status must be true or false.",
      });
      return;
    }

    const review = await Review.findByIdAndUpdate(
      id,
      { isApproved },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!review) {
      res.status(404).json({
        success: false,
        message: "Review not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: isApproved
        ? "Review approved successfully."
        : "Review rejected successfully.",
      data: review,
    });
  } catch (error) {
    console.error("Review approval error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update review approval.",
    });
  }
};

// DELETE REVIEW
export const deleteReview = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
      return;
    }

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      res.status(404).json({
        success: false,
        message: "Review not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete review.",
    });
  }
};
