
import { Request, Response } from "express";

import AppointmentSlot from "../models/AppointmentSlot.js";

import {
  appointmentServices,
  businessHours,
  appointmentSettings,
} from "../config/appointmentConfig.js";

export const getAvailableSlots = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { date, service } = req.query;

    if (
      typeof date !== "string" ||
      typeof service !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a date and service.",
      });
      return;
    }

    if (
      !Object.prototype.hasOwnProperty.call(
        appointmentServices,
        service
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Selected service is not available.",
      });
      return;
    }

    // Validate YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid date.",
      });
      return;
    }

    const [year, month, day] = date.split("-").map(Number);

    const calendarDate = new Date(
      Date.UTC(year, month - 1, day)
    );

    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid calendar date.",
      });
      return;
    }

    const weekday = calendarDate.getUTCDay();

    if (!businessHours.workingDays.includes(weekday)) {
      res.status(200).json({
        success: true,
        availableSlots: [],
        message: "Appointments are not available on this day.",
      });
      return;
    }

    const duration =
      appointmentServices[
        service as keyof typeof appointmentServices
      ].duration;

    const [openingHour, openingMinute] =
      businessHours.openingTime.split(":").map(Number);

    const [closingHour, closingMinute] =
      businessHours.closingTime.split(":").map(Number);

    const openingMinutes =
      openingHour * 60 + openingMinute;

    const closingMinutes =
      closingHour * 60 + closingMinute;

    const interval = appointmentSettings.slotInterval;

    const allSlotKeys: string[] = [];

    const candidates: {
      time: string;
      slotKeys: string[];
    }[] = [];

    // Generate possible appointment start times.
    for (
      let minutes = openingMinutes;
      minutes + duration <= closingMinutes;
      minutes += interval
    ) {
      const hour = Math.floor(minutes / 60);
      const minute = minutes % 60;

      // Lagos is UTC+1.
      const timestamp = Date.UTC(
        year,
        month - 1,
        day,
        hour - 1,
        minute
      );

      const minimumNotice =
        appointmentSettings.minimumBookingNoticeHours *
        60 *
        60 *
        1000;

      if (timestamp < Date.now() + minimumNotice) {
        continue;
      }

      const endTimestamp =
        timestamp + duration * 60 * 1000;

      const slotKeys: string[] = [];

      for (
        let time = timestamp;
        time < endTimestamp;
        time += interval * 60 * 1000
      ) {
        const key = `slot:${time}`;
        slotKeys.push(key);
        allSlotKeys.push(key);
      }

      candidates.push({
        time: `${String(hour).padStart(2, "0")}:${String(
          minute
        ).padStart(2, "0")}`,
        slotKeys,
      });
    }

    // Find slots that have already been reserved.
    const reservedSlots = await AppointmentSlot.find({
      slotKey: { $in: allSlotKeys },
    }).select("slotKey");

    const bookedKeys = new Set(
      reservedSlots.map((slot) => slot.slotKey)
    );

    // Keep only appointment times where every required
    // 15-minute slot is available.
    const availableSlots = candidates
      .filter((candidate) =>
        candidate.slotKeys.every(
          (key) => !bookedKeys.has(key)
        )
      )
      .map((candidate) => candidate.time);

    res.status(200).json({
      success: true,
      date,
      service,
      duration,
      availableSlots,
    });
  } catch (error) {
    console.error("Get available slots error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve available appointment times.",
    });
  }
};
