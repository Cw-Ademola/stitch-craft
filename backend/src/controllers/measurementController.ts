import { Request, Response } from "express";
import mongoose from "mongoose";

import Measurement from "../models/Measurement.js";

// ==========================================
// ADMIN: CREATE CUSTOMER MEASUREMENT
// ==========================================

export const createMeasurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { customerName, email, phone, measurements, notes } = req.body;

    if (!customerName || !email || !phone || !measurements) {
      res.status(400).json({
        success: false,
        message: "Please provide all required customer details and measurements.",
      });
      return;
    }

    const measurement = await Measurement.create({
      customerName,
      email,
      phone,
      measurements,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Customer measurements saved successfully.",
      data: measurement,
    });
  } catch (error) {
    console.error("Create measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save customer measurements.",
    });
  }
};

// ==========================================
// ADMIN: GET ALL MEASUREMENTS
// ==========================================

export const getAllMeasurements = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const measurements = await Measurement.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: measurements.length,
      data: measurements,
    });
  } catch (error) {
    console.error("Get measurements error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve customer measurements.",
    });
  }
};

// ==========================================
// ADMIN: GET SINGLE MEASUREMENT
// ==========================================

export const getMeasurementById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid measurement ID.",
      });
      return;
    }

    const measurement = await Measurement.findById(id);

    if (!measurement) {
      res.status(404).json({
        success: false,
        message: "Measurement record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: measurement,
    });
  } catch (error) {
    console.error("Get measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve measurement.",
    });
  }
};

// ==========================================
// ADMIN: UPDATE MEASUREMENT
// ==========================================

export const updateMeasurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid measurement ID.",
      });
      return;
    }

    const allowedFields = [
      "customerName",
      "email",
      "phone",
      "measurements",
      "notes",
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

    const measurement = await Measurement.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!measurement) {
      res.status(404).json({
        success: false,
        message: "Measurement record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Customer measurements updated successfully.",
      data: measurement,
    });
  } catch (error) {
    console.error("Update measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update customer measurements.",
    });
  }
};

// ==========================================
// ADMIN: DELETE MEASUREMENT
// ==========================================

export const deleteMeasurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid measurement ID.",
      });
      return;
    }

    const measurement = await Measurement.findByIdAndDelete(id);

    if (!measurement) {
      res.status(404).json({
        success: false,
        message: "Measurement record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Customer measurements deleted successfully.",
    });
  } catch (error) {
    console.error("Delete measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete customer measurements.",
    });
  }
};

// ==========================================
// CUSTOMER: CREATE OWN MEASUREMENT
// ==========================================

export const createMyMeasurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Please log in to save your measurements.",
      });
      return;
    }

    const { measurements, notes, phone } = req.body;

    const customerPhone = req.customer.phone || phone;

    if (!measurements || typeof measurements !== "object" || Array.isArray(measurements)) {
      res.status(400).json({
        success: false,
        message: "Please provide your measurements.",
      });
      return;
    }

    if (typeof customerPhone !== "string" || !customerPhone.trim()) {
      res.status(400).json({
        success: false,
        message: "Please provide a phone number.",
      });
      return;
    }

    const measurement = await Measurement.create({
      customerId: req.customer._id,
      customerName: req.customer.fullName,
      email: req.customer.email,
      phone: customerPhone.trim(),
      measurements,
      notes: typeof notes === "string" ? notes : "",
    });

    res.status(201).json({
      success: true,
      message: "Your measurements have been saved successfully.",
      data: measurement,
    });
  } catch (error) {
    console.error("Create personal measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save your measurements.",
    });
  }
};

// ==========================================
// CUSTOMER: GET OWN MEASUREMENTS
// ==========================================

export const getMyMeasurements = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Please log in to view your measurements.",
      });
      return;
    }

    const measurements = await Measurement.find({
      customerId: req.customer._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: measurements.length,
      data: measurements,
    });
  } catch (error) {
    console.error("Get personal measurements error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your measurements.",
    });
  }
};

// ==========================================
// CUSTOMER: GET ONE OF OWN MEASUREMENTS
// ==========================================

export const getMyMeasurementById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Please log in to view your measurements.",
      });
      return;
    }

    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid measurement ID.",
      });
      return;
    }

    const measurement = await Measurement.findOne({
      _id: id,
      customerId: req.customer._id,
    });

    if (!measurement) {
      res.status(404).json({
        success: false,
        message: "Measurement record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: measurement,
    });
  } catch (error) {
    console.error("Get personal measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your measurement.",
    });
  }
};

// ==========================================
// CUSTOMER: UPDATE OWN MEASUREMENT
// ==========================================

export const updateMyMeasurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Please log in to update your measurements.",
      });
      return;
    }

    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid measurement ID.",
      });
      return;
    }

    const updateData: Record<string, unknown> = {};

    if (req.body.measurements !== undefined) {
      if (
        typeof req.body.measurements !== "object" ||
        req.body.measurements === null ||
        Array.isArray(req.body.measurements)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid measurements provided.",
        });
        return;
      }

      updateData.measurements = req.body.measurements;
    }

    if (req.body.notes !== undefined) {
      if (typeof req.body.notes !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid notes provided.",
        });
        return;
      }

      updateData.notes = req.body.notes;
    }

    if (req.body.phone !== undefined) {
      if (
        typeof req.body.phone !== "string" ||
        !req.body.phone.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid phone number.",
        });
        return;
      }

      updateData.phone = req.body.phone.trim();
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid measurement updates provided.",
      });
      return;
    }

    const measurement = await Measurement.findOneAndUpdate(
      {
        _id: id,
        customerId: req.customer._id,
      },
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!measurement) {
      res.status(404).json({
        success: false,
        message: "Measurement record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Your measurements have been updated successfully.",
      data: measurement,
    });
  } catch (error) {
    console.error("Update personal measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update your measurements.",
    });
  }
};

// ==========================================
// CUSTOMER: DELETE OWN MEASUREMENT
// ==========================================

export const deleteMyMeasurement = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.customer) {
      res.status(401).json({
        success: false,
        message: "Please log in to delete your measurements.",
      });
      return;
    }

    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid measurement ID.",
      });
      return;
    }

    const measurement = await Measurement.findOneAndDelete({
      _id: id,
      customerId: req.customer._id,
    });

    if (!measurement) {
      res.status(404).json({
        success: false,
        message: "Measurement record not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Your measurement has been deleted successfully.",
    });
  } catch (error) {
    console.error("Delete personal measurement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete your measurement.",
    });
  }
};
