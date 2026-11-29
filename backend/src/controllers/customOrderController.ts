
import { Request, Response } from "express";
import mongoose from "mongoose";

import CustomOrder, {
  type ICustomOrder,
} from "../models/CustomOrder.js";

import Measurement from "../models/Measurement.js";

// ==========================================
// SHARED: CREATE CUSTOM ORDER
// ==========================================

const createOrder = async (
  req: Request,
  res: Response,
  customerMode: boolean
): Promise<void> => {
  try {
    const body = req.body;
    const customer = customerMode ? req.customer : undefined;

    if (customerMode && !customer) {
      res.status(401).json({
        success: false,
        message: "Please log in to place a custom order.",
      });
      return;
    }

    // PERSONAL INFORMATION
    const customerName = customer
      ? customer.fullName
      : body.fullName ?? body.customerName;

    const email = customer ? customer.email : body.email;

    const phone = customer
      ? customer.phone?.trim() || body.phone?.trim()
      : body.phone?.trim();

    // GARMENT INFORMATION
    const service = body.garmentType ?? body.service;
    const description = body.description;

    if (!customerName || !email || !phone || !service || !description) {
      res.status(400).json({
        success: false,
        message:
          "Customer name, email, phone, outfit type, and description are required.",
      });
      return;
    }

    // EMAIL VALIDATION
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    // SERVICE VALIDATION
    const allowedServices = [
      "Bespoke Suit",
      "Kaftan attire",
      "Agbada",
      "Corporate Wear",
      "Wedding attire",
      "Evening Dress",
      "Custom design",
    ];

    if (!allowedServices.includes(service)) {
      res.status(400).json({
        success: false,
        message: "Invalid outfit type selected.",
      });
      return;
    }

    // GENDER VALIDATION
    const gender = body.gender;

    if (gender && !["Male", "Female"].includes(gender)) {
      res.status(400).json({
        success: false,
        message: "Invalid gender selection.",
      });
      return;
    }

    // DELIVERY DATE
    const deliveryDate =
      body.preferredDeliveryDate ?? body.deliveryDate;

    let preferredDeliveryDate: Date | undefined;

    if (deliveryDate) {
      const parsedDate = new Date(deliveryDate);

      if (Number.isNaN(parsedDate.getTime())) {
        res.status(400).json({
          success: false,
          message: "Invalid preferred delivery date.",
        });
        return;
      }

      preferredDeliveryDate = parsedDate;
    }

    // BUDGET
    const budget =
      body.budget !== undefined && body.budget !== null
        ? String(body.budget)
        : "";

    // REFERENCE IMAGES
    const referenceImages = body.referenceImages ?? [];

    if (!Array.isArray(referenceImages) || referenceImages.length > 10) {
      res.status(400).json({
        success: false,
        message: "You can upload a maximum of 10 reference images.",
      });
      return;
    }

    const validImageUrls = referenceImages.every(
      (image: unknown) =>
        typeof image === "string" &&
        /^https:\/\/res\.cloudinary\.com\//.test(image)
    );

    if (!validImageUrls) {
      res.status(400).json({
        success: false,
        message: "Please provide valid Cloudinary image URLs.",
      });
      return;
    }

    // MEASUREMENTS
    const measurements = body.measurements
      ? {
          chest: Number(body.measurements.chest) || undefined,
          waist: Number(body.measurements.waist) || undefined,
          hips: Number(body.measurements.hips) || undefined,
          shoulder: Number(body.measurements.shoulder) || undefined,
          sleeve: Number(body.measurements.sleeve) || undefined,
          trouserLength:
            Number(body.measurements.trouserLength) || undefined,
          height: Number(body.measurements.height) || undefined,
          weight: Number(body.measurements.weight) || undefined,
        }
      : undefined;

    // DESIGN PREFERENCES
    const designPreferences = body.designPreferences
      ? {
          collar: body.designPreferences.collar ?? "",
          sleeveStyle: body.designPreferences.sleeveStyle ?? "",
          pocketStyle: body.designPreferences.pocketStyle ?? "",
          embroidery: body.designPreferences.embroidery ?? "",
        }
      : undefined;

    // OPTIONAL SAVED MEASUREMENT
    let measurementId: mongoose.Types.ObjectId | undefined;

    if (body.measurementId) {
      if (!mongoose.isValidObjectId(body.measurementId)) {
        res.status(400).json({
          success: false,
          message: "Invalid measurement ID.",
        });
        return;
      }

      const savedMeasurement = await Measurement.findById(
        body.measurementId
      );

      if (!savedMeasurement) {
        res.status(404).json({
          success: false,
          message: "Saved measurement record not found.",
        });
        return;
      }

      measurementId = savedMeasurement._id;
    }

    // CREATE ORDER
    const orderData: Partial<ICustomOrder> = {
      customerId: customer?._id,
      customerName,
      email,
      phone,
      gender,
      service,
      description,
      occasion: body.occasion ?? "",
      fit: body.fit ?? "",
      fabricPreference: body.fabricPreference ?? "",
      color: body.color ?? "",
      budget,
      preferredDeliveryDate,
      measurements,
      designPreferences,
      measurementId,
      referenceImages,
      notes: body.notes ?? "",
      status: "pending",
    };

    const order = await CustomOrder.create(orderData);

    res.status(201).json({
      success: true,
      message: "Custom order created successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Create custom order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create custom order.",
    });
  }
};

// ==========================================
// ADMIN: CREATE CUSTOM ORDER
// ==========================================

export const createCustomOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  await createOrder(req, res, false);
};

// ==========================================
// CUSTOMER: CREATE MY CUSTOM ORDER
// ==========================================

export const createMyCustomOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  await createOrder(req, res, true);
};

// ==========================================
// ADMIN: GET ALL CUSTOM ORDERS
// ==========================================

export const getAllCustomOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const orders = await CustomOrder.find()
      .populate("customerId", "fullName email phone")
      .populate("measurementId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get all custom orders error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve custom orders.",
    });
  }
};

// ==========================================
// CUSTOMER: GET MY CUSTOM ORDERS
// ==========================================

export const getMyCustomOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const orders = await CustomOrder.find({
      customerId: req.customer._id,
    })
      .populate("measurementId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get my custom orders error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your custom orders.",
    });
  }
};

// ==========================================
// ADMIN: GET CUSTOM ORDER BY ID
// ==========================================

export const getCustomOrderById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    const order = await CustomOrder.findById(id)
      .populate("customerId", "fullName email phone")
      .populate("measurementId");

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Custom order not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get custom order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve custom order.",
    });
  }
};

// ==========================================
// CUSTOMER: GET MY CUSTOM ORDER BY ID
// ==========================================

export const getMyCustomOrderById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = req.params.id as string;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    const order = await CustomOrder.findOne({
      _id: id,
      customerId: req.customer._id,
    }).populate("measurementId");

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Custom order not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get my custom order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve custom order.",
    });
  }
};

// ==========================================
// ADMIN: UPDATE CUSTOM ORDER
// ==========================================

export const updateCustomOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    const order = await CustomOrder.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Custom order not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Custom order updated successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Update custom order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update custom order.",
    });
  }
};

// ==========================================
// ADMIN: UPDATE CUSTOM ORDER STATUS
// ==========================================

export const updateCustomOrderStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "reviewed",
      "quoted",
      "approved",
      "in_progress",
      "completed",
      "cancelled",
    ];

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
      return;
    }

    const order = await CustomOrder.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Custom order not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      data: order,
    });
  } catch (error) {
    console.error("Update custom order status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};

// ==========================================
// ADMIN: DELETE CUSTOM ORDER
// ==========================================

export const deleteCustomOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    const order = await CustomOrder.findByIdAndDelete(id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Custom order not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Custom order deleted successfully.",
    });
  } catch (error) {
    console.error("Delete custom order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete custom order.",
    });
  }
};
