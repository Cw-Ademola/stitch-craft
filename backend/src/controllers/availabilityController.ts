import { Request, Response } from "express";
import Appointment from "../models/Appointment.js";

import {
  appointmentServices,
  businessHours,
  appointmentSettings,
} from "../config/appointmentConfig.js";

// Convert a Lagos local date and time into a JavaScript Date.
// Lagos uses UTC+1.
const lagosDateTime = (date: string, time: string): Date => {
  return new Date(`${date}T${time}:00+01:00`);
};

// GET AVAILABLE APPOINTMENT SLOTS
export const getAvailableSlots = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const date = String(req.query.date ?? "");
    const service = String(req.query.service ?? "");

    // Validate required query parameters
    if (!date || !service) {
      res.status(400).json({
        success: false,
        message: "Please provide an appointment date and service.",
      });
      return;
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({
        success: false,
        message: "Date must use YYYY-MM-DD format.",
      });
      return;
    }

    const [year, month, day] = date.split("-").map(Number);
    const calendarDate = new Date(Date.UTC(year, month - 1, day));

    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid calendar date.",
      });
      return;
    }

    // Validate selected service
    if (!Object.prototype.hasOwnProperty.call(appointmentServices, service)) {
      res.status(400).json({
        success: false,
        message: "Selected appointment service is not available.",
      });
      return;
    }

    const selectedService =
      appointmentServices[service as keyof typeof appointmentServices];

    const duration = selectedService.duration;

    // Check business operating days
    const dayOfWeek = calendarDate.getUTCDay();

    if (!businessHours.workingDays.includes(dayOfWeek)) {
      res.status(200).json({
        success: true,
        date,
        service,
        duration,
        availableSlots: [],
        message: "We are closed on this day.",
      });
      return;
    }

    const openingTime = businessHours.openingTime;
    const closingTime = businessHours.closingTime;

    const openingDate = lagosDateTime(date, openingTime);
    const closingDate = lagosDateTime(date, closingTime);

    // Retrieve appointments that could overlap with this day.
    // Cancelled and completed appointments do not block new bookings.
    const searchStart = new Date(
      openingDate.getTime() - 180 * 60 * 1000
    );

    const existingAppointments = await Appointment.find({
      appointmentDate: {
        $gte: searchStart,
        $lt: closingDate,
      },
      status: {
        $in: ["pending", "confirmed"],
      },
    });

    // Calculate the end time of each existing appointment.
    const bookedIntervals = existingAppointments.map((appointment) => {
      const existingService =
        appointmentServices[
          appointment.service as keyof typeof appointmentServices
        ];

      // Use 60 minutes as a safe fallback for older or unknown services.
      const existingDuration = existingService?.duration ?? 60;

      const start = appointment.appointmentDate.getTime();

      return {
        start,
        end: start + existingDuration * 60 * 1000,
      };
    });

    const availableSlots: {
      time: string;
      start: string;
      end: string;
    }[] = [];

    const interval = appointmentSettings.slotInterval;
    const minimumNotice =
      appointmentSettings.minimumBookingNoticeHours * 60 * 60 * 1000;

    const now = Date.now();

    const [openingHour, openingMinute] = openingTime
      .split(":")
      .map(Number);

    const [closingHour, closingMinute] = closingTime
      .split(":")
      .map(Number);

    const openingMinutes = openingHour * 60 + openingMinute;
    const closingMinutes = closingHour * 60 + closingMinute;

    // Generate available slots at the configured interval.
    for (
      let minutes = openingMinutes;
      minutes + duration <= closingMinutes;
      minutes += interval
    ) {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;

      const time = `${String(hours).padStart(2, "0")}:${String(
        remainingMinutes
      ).padStart(2, "0")}`;

      const slotStart = lagosDateTime(date, time);

      const slotEnd = new Date(
        slotStart.getTime() + duration * 60 * 1000
      );

      // Reject slots that are too close to the current time.
      if (slotStart.getTime() < now + minimumNotice) {
        continue;
      }

      // Check whether this slot overlaps an existing appointment.
      const hasConflict = bookedIntervals.some((booking) => {
        return (
          slotStart.getTime() < booking.end &&
          slotEnd.getTime() > booking.start
        );
      });

      if (!hasConflict) {
        availableSlots.push({
          time,
          start: slotStart.toISOString(),
          end: slotEnd.toISOString(),
        });
      }
    }

    res.status(200).json({
      success: true,
      date,
      service,
      duration,
      timeZone: appointmentSettings.timeZone,
      availableSlots,
      totalAvailable: availableSlots.length,
    });
  } catch (error) {
    console.error("Get available slots error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve available appointment slots.",
    });
  }
};
