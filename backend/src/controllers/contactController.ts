import { Request, Response } from "express";
import mongoose from "mongoose";
import ContactMessage from "../models/ContactMessage.js";

export const createContactMessage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide your name, email, subject and message.",
      });
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length < 5 ||
      message.trim().length > 3000
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email and message.",
      });
      return;
    }

    if (phone !== undefined && typeof phone !== "string") {
      res.status(400).json({
        success: false,
        message: "Phone must be a string.",
      });
      return;
    }

    const contactMessage = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: typeof phone === "string" ? phone.trim() : "",
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Your message has been sent successfully.",
      data: contactMessage,
    });
  } catch (error) {
    console.error("Create contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to send your message.",
    });
  }
};

export const getAllContactMessages = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const messages = await ContactMessage.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    console.error("Get contact messages error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve contact messages.",
    });
  }
};

export const getContactMessageById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
      return;
    }

    const message = await ContactMessage.findById(id);

    if (!message) {
      res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error("Get contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve contact message.",
    });
  }
};

export const updateContactMessageStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
      return;
    }

    if (!["unread", "read", "replied"].includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid message status.",
      });
      return;
    }

    const updatedMessage = await ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedMessage) {
      res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Message status updated successfully.",
      data: updatedMessage,
    });
  } catch (error) {
    console.error("Update contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update message status.",
    });
  }
};

export const deleteContactMessage = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
      return;
    }

    const deletedMessage = await ContactMessage.findByIdAndDelete(id);

    if (!deletedMessage) {
      res.status(404).json({
        success: false,
        message: "Contact message not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Contact message deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contact message error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete contact message.",
    });
  }
};
