import mongoose, { Schema, Document } from "mongoose";

export interface IAppointmentSlot extends Document {
  slotKey: string;
  appointmentId: mongoose.Types.ObjectId;
}

const appointmentSlotSchema = new Schema<IAppointmentSlot>(
  {
    slotKey: {
      type: String,
      required: true,
      unique: true,
    },
    appointmentId: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const AppointmentSlot = mongoose.model<IAppointmentSlot>(
  "AppointmentSlot",
  appointmentSlotSchema
);

export default AppointmentSlot;
