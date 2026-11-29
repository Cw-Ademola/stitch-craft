import { Request, Response } from "express";
import mongoose from "mongoose";

import Appointment from "../models/Appointment.js";
import AppointmentSlot from "../models/AppointmentSlot.js";

import {
  appointmentServices,
  businessHours,
  appointmentSettings,
} from "../config/appointmentConfig.js";

type AppointmentDoc = InstanceType<typeof Appointment>;

interface AppointmentUpdateData {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  service?: unknown;
  appointmentDate?: unknown;
  message?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Generate reservation keys for an appointment
const generateSlotKeys = (
  startDate: Date,
  duration: number
): string[] => {
  const interval = appointmentSettings.slotInterval * 60 * 1000;
  const endTime = startDate.getTime() + duration * 60 * 1000;

  const keys: string[] = [];

  for (
    let time = startDate.getTime();
    time < endTime;
    time += interval
  ) {
    keys.push(`slot:${time}`);
  }

  return keys;
};

// Validate appointment date, business hours and booking notice
const validateSchedule = (
  startDate: Date,
  duration: number
): string | null => {
  if (Number.isNaN(startDate.getTime())) {
    return "Please provide a valid appointment date.";
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: appointmentSettings.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(startDate);

  const getPart = (type: string): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  const weekdayNumbers: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const day = weekdayNumbers[getPart("weekday")];

  if (!businessHours.workingDays.includes(day)) {
    return "Appointments are not available on this day.";
  }

  const hour = Number(getPart("hour"));
  const minute = Number(getPart("minute"));
  const second = Number(getPart("second"));

  if (
    minute % appointmentSettings.slotInterval !== 0 ||
    second !== 0 ||
    startDate.getMilliseconds() !== 0
  ) {
    return `Please select a valid ${appointmentSettings.slotInterval}-minute appointment slot.`;
  }

  const [openingHour, openingMinute] =
    businessHours.openingTime.split(":").map(Number);

  const [closingHour, closingMinute] =
    businessHours.closingTime.split(":").map(Number);

  const opening = openingHour * 60 + openingMinute;
  const closing = closingHour * 60 + closingMinute;

  const appointmentStart = hour * 60 + minute;
  const appointmentEnd = appointmentStart + duration;

  if (
    appointmentStart < opening ||
    appointmentEnd > closing
  ) {
    return "This appointment falls outside business hours.";
  }

  const minimumNotice =
    appointmentSettings.minimumBookingNoticeHours *
    60 *
    60 *
    1000;

  if (startDate.getTime() < Date.now() + minimumNotice) {
    return `Appointments must be booked at least ${appointmentSettings.minimumBookingNoticeHours} hours ahead.`;
  }

  return null;
};

// ============================================
// ADMIN APPOINTMENT FUNCTIONS
// ============================================

// GET ALL APPOINTMENTS - ADMIN
export const getAllAppointments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const appointments = await Appointment.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      total: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get appointments error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve appointments.",
    });
  }
};

// GET ONE APPOINTMENT - ADMIN
export const getAppointmentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error("Get appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve appointment.",
    });
  }
};

// UPDATE OR RESCHEDULE APPOINTMENT - ADMIN
export const updateAppointment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const session = await mongoose.startSession();

  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    const allowedFields: (keyof AppointmentUpdateData)[] = [
      "name",
      "email",
      "phone",
      "service",
      "appointmentDate",
      "message",
    ];

    const updateData: AppointmentUpdateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: "Please provide details to update.",
      });
      return;
    }

    const requiredStringFields = [
      "name",
      "email",
      "phone",
      "service",
    ] as const;

    for (const field of requiredStringFields) {
      const value = updateData[field];

      if (
        value !== undefined &&
        (typeof value !== "string" || !value.trim())
      ) {
        res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string.`,
        });
        return;
      }
    }

    if (typeof updateData.email === "string") {
      const normalizedEmail = updateData.email.trim().toLowerCase();

      if (!EMAIL_REGEX.test(normalizedEmail)) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid email address.",
        });
        return;
      }

      updateData.email = normalizedEmail;
    }

    let updatedAppointment: AppointmentDoc | null = null;

    await session.withTransaction(async () => {
      const appointment = await Appointment.findById(id).session(session);

      if (!appointment) {
        throw new Error("APPOINTMENT_NOT_FOUND");
      }

      if (
        appointment.status === "cancelled" ||
        appointment.status === "completed"
      ) {
        throw new Error("APPOINTMENT_CANNOT_BE_UPDATED");
      }

      const nextService =
        typeof updateData.service === "string"
          ? updateData.service
          : appointment.service;

      if (
        !Object.prototype.hasOwnProperty.call(
          appointmentServices,
          nextService
        )
      ) {
        throw new Error("INVALID_SERVICE");
      }

      const selectedService =
        appointmentServices[
          nextService as keyof typeof appointmentServices
        ];

      const nextDate =
        updateData.appointmentDate !== undefined
          ? new Date(String(updateData.appointmentDate))
          : appointment.appointmentDate;

      const scheduleChanged =
        updateData.appointmentDate !== undefined ||
        updateData.service !== undefined;

      if (scheduleChanged) {
        const scheduleError = validateSchedule(
          nextDate,
          selectedService.duration
        );

        if (scheduleError) {
          throw new Error(`SCHEDULE:${scheduleError}`);
        }

        await AppointmentSlot.deleteMany({
          appointmentId: appointment._id,
        }).session(session);

        const newSlotKeys = generateSlotKeys(
          nextDate,
          selectedService.duration
        );

        await AppointmentSlot.insertMany(
          newSlotKeys.map((slotKey) => ({
            slotKey,
            appointmentId: appointment._id,
          })),
          { session }
        );
      }

      if (typeof updateData.name === "string") {
        appointment.name = updateData.name.trim();
      }

      if (typeof updateData.email === "string") {
        appointment.email = updateData.email;
      }

      if (typeof updateData.phone === "string") {
        appointment.phone = updateData.phone.trim();
      }

      if (typeof updateData.service === "string") {
        appointment.service = updateData.service;
      }

      if (updateData.appointmentDate !== undefined) {
        appointment.appointmentDate = nextDate;
      }

      if (typeof updateData.message === "string") {
        appointment.message = updateData.message.trim();
      }

      updatedAppointment = await appointment.save({ session });
    });

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully.",
      data: updatedAppointment,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "APPOINTMENT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    if (message === "APPOINTMENT_CANNOT_BE_UPDATED") {
      res.status(409).json({
        success: false,
        message: "This appointment cannot be updated.",
      });
      return;
    }

    if (message === "INVALID_SERVICE") {
      res.status(400).json({
        success: false,
        message: "Selected service is not available.",
      });
      return;
    }

    if (message.startsWith("SCHEDULE:")) {
      res.status(400).json({
        success: false,
        message: message.replace("SCHEDULE:", ""),
      });
      return;
    }

    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        success: false,
        message: "This appointment time is already booked.",
      });
      return;
    }

    console.error("Update appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update appointment.",
    });
  } finally {
    await session.endSession();
  }
};

// CANCEL APPOINTMENT - ADMIN
export const cancelAppointment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const session = await mongoose.startSession();

  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    let cancelledAppointment: AppointmentDoc | null = null;

    await session.withTransaction(async () => {
      const appointment = await Appointment.findById(id).session(session);

      if (!appointment) {
        throw new Error("APPOINTMENT_NOT_FOUND");
      }

      if (appointment.status === "cancelled") {
        throw new Error("ALREADY_CANCELLED");
      }

      if (appointment.status === "completed") {
        throw new Error("ALREADY_COMPLETED");
      }

      appointment.status = "cancelled";

      cancelledAppointment = await appointment.save({ session });

      await AppointmentSlot.deleteMany({
        appointmentId: appointment._id,
      }).session(session);
    });

    res.status(200).json({
      success: true,
      message: "Appointment cancelled and time slots released.",
      data: cancelledAppointment,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "APPOINTMENT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    if (message === "ALREADY_CANCELLED") {
      res.status(409).json({
        success: false,
        message: "This appointment is already cancelled.",
      });
      return;
    }

    if (message === "ALREADY_COMPLETED") {
      res.status(409).json({
        success: false,
        message: "A completed appointment cannot be cancelled.",
      });
      return;
    }

    console.error("Cancel appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to cancel appointment.",
    });
  } finally {
    await session.endSession();
  }
};

// DELETE APPOINTMENT - ADMIN
export const deleteAppointment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const session = await mongoose.startSession();

  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    await session.withTransaction(async () => {
      const appointment = await Appointment.findById(id).session(session);

      if (!appointment) {
        throw new Error("APPOINTMENT_NOT_FOUND");
      }

      await AppointmentSlot.deleteMany({
        appointmentId: appointment._id,
      }).session(session);

      await Appointment.findByIdAndDelete(id).session(session);
    });

    res.status(200).json({
      success: true,
      message: "Appointment deleted and reserved slots released.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "APPOINTMENT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    console.error("Delete appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete appointment.",
    });
  } finally {
    await session.endSession();
  }
};

// UPDATE APPOINTMENT STATUS - ADMIN
export const updateAppointmentStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    const allowedStatuses = ["confirmed", "completed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
      return;
    }

    const appointment = await Appointment.findById(id);

    if (!appointment) {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    if (
      appointment.status === "cancelled" ||
      appointment.status === "completed"
    ) {
      res.status(409).json({
        success: false,
        message: "This appointment can no longer be updated.",
      });
      return;
    }

    if (
      appointment.status === "pending" &&
      status === "completed"
    ) {
      res.status(400).json({
        success: false,
        message: "Confirm the appointment before completing it.",
      });
      return;
    }

    appointment.status = status;

    await appointment.save();

    if (status === "cancelled") {
      await AppointmentSlot.deleteMany({
        appointmentId: appointment._id,
      });
    }

    res.status(200).json({
      success: true,
      message: `Appointment ${status} successfully.`,
      data: appointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update appointment status.",
    });
  }
};

// ============================================
// CUSTOMER APPOINTMENT FUNCTIONS
// ============================================

// CREATE APPOINTMENT - CUSTOMER
export const createMyAppointment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const session = await mongoose.startSession();

  try {
    const customer = req.customer;

    if (!customer) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const {
      service,
      appointmentDate,
      message,
    } = req.body;

    if (!service || !appointmentDate) {
      res.status(400).json({
        success: false,
        message: "Service and appointment date are required.",
      });
      return;
    }

    if (
      typeof service !== "string" ||
      !Object.prototype.hasOwnProperty.call(
        appointmentServices,
        service
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Selected appointment service is not available.",
      });
      return;
    }

    const selectedService =
      appointmentServices[
        service as keyof typeof appointmentServices
      ];

    // Always use the phone number saved in the customer's profile.
    const customerPhone = customer.phone;

    if (
      typeof customerPhone !== "string" ||
      !customerPhone.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Please add your phone number to your profile before booking.",
      });
      return;
    }

    const selectedDate = new Date(appointmentDate);

    const scheduleError = validateSchedule(
      selectedDate,
      selectedService.duration
    );

    if (scheduleError) {
      res.status(400).json({
        success: false,
        message: scheduleError,
      });
      return;
    }

    let createdAppointment: AppointmentDoc | null = null;

    await session.withTransaction(async () => {
      const appointments = await Appointment.create(
        [
          {
            customerId: customer._id,
            name: customer.fullName,
            email: customer.email,
            phone: customerPhone.trim(),
            service,
            appointmentDate: selectedDate,
            message:
              typeof message === "string" ? message.trim() : "",
            status: "pending",
          },
        ],
        { session }
      );

      const appointment = appointments[0];

      const slotKeys = generateSlotKeys(
        selectedDate,
        selectedService.duration
      );

      await AppointmentSlot.insertMany(
        slotKeys.map((slotKey) => ({
          slotKey,
          appointmentId: appointment._id,
        })),
        { session }
      );

      createdAppointment = appointment;
    });

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      data: createdAppointment,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        success: false,
        message: "This appointment time is no longer available.",
      });
      return;
    }

    console.error("Create customer appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to book appointment.",
    });
  } finally {
    await session.endSession();
  }
};

// GET CUSTOMER'S APPOINTMENTS
export const getMyAppointments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const customer = req.customer;

    if (!customer) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const appointments = await Appointment.find({
      customerId: customer._id,
    }).sort({
      appointmentDate: -1,
    });

    res.status(200).json({
      success: true,
      total: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get customer appointments error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your appointments.",
    });
  }
};

// GET ONE CUSTOMER APPOINTMENT
export const getMyAppointmentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const customer = req.customer;
    const id = String(req.params.id);

    if (!customer) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    const appointment = await Appointment.findOne({
      _id: id,
      customerId: customer._id,
    });

    if (!appointment) {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    console.error("Get customer appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve appointment.",
    });
  }
};

// CANCEL CUSTOMER APPOINTMENT
export const cancelMyAppointment = async (
  req: Request,
  res: Response
): Promise<void> => {
  const session = await mongoose.startSession();

  try {
    const customer = req.customer;
    const id = String(req.params.id);

    if (!customer) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
      return;
    }

    let cancelledAppointment: AppointmentDoc | null = null;

    await session.withTransaction(async () => {
      const appointment = await Appointment.findOne({
        _id: id,
        customerId: customer._id,
      }).session(session);

      if (!appointment) {
        throw new Error("APPOINTMENT_NOT_FOUND");
      }

      if (appointment.status === "cancelled") {
        throw new Error("ALREADY_CANCELLED");
      }

      if (appointment.status === "completed") {
        throw new Error("ALREADY_COMPLETED");
      }

      appointment.status = "cancelled";

      cancelledAppointment = await appointment.save({ session });

      await AppointmentSlot.deleteMany({
        appointmentId: appointment._id,
      }).session(session);
    });

    res.status(200).json({
      success: true,
      message: "Your appointment has been cancelled successfully.",
      data: cancelledAppointment,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "APPOINTMENT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
      return;
    }

    if (message === "ALREADY_CANCELLED") {
      res.status(409).json({
        success: false,
        message: "This appointment is already cancelled.",
      });
      return;
    }

    if (message === "ALREADY_COMPLETED") {
      res.status(409).json({
        success: false,
        message: "A completed appointment cannot be cancelled.",
      });
      return;
    }

    console.error("Cancel customer appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to cancel your appointment.",
    });
  } finally {
    await session.endSession();
  }
};
