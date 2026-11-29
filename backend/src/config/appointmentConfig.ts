export const appointmentServices = {
  "Bespoke Suit": {
    name: "Bespoke Suit",
    duration: 60,
  },

  "Kaftan Attire": {
    name: "Kaftan Attire",
    duration: 45,
  },

  "Wedding Attire": {
    name: "Wedding Attire",
    duration: 90,
  },

  "Custom Design": {
    name: "Custom Design",
    duration: 60,
  },
} as const;

export type AppointmentService = keyof typeof appointmentServices;

export const businessHours = {
  openingTime: "09:00",
  closingTime: "18:00",

  workingDays: [1, 2, 3, 4, 5, 6],
};

export const appointmentSettings = {
  timeZone: "Africa/Lagos",
  slotInterval: 15,
  minimumBookingNoticeHours: 2,
};
