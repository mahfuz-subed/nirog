import { randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { slotCollection } from "../slot/slot.model.js";
import {
  appointmentCollection,
  type AppointmentDocument,
  type AppointmentStatus,
} from "./appointment.model.js";

function bookingReference(date: string): string {
  const day = date.replaceAll("-", "");
  return `NIR-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createBooking(
  patientId: ObjectId,
  slotId: ObjectId,
  symptoms?: string,
  medicalHistory?: string,
): Promise<AppointmentDocument> {
  const slot = await slotCollection.findOne({ _id: slotId });
  if (!slot) {
    throw new AppError(404, "SLOT_NOT_FOUND", "Slot not found");
  }

  const confirmed = await appointmentCollection.findOne({
    doctorId: slot.doctorId,
    date: slot.date,
    startTime: slot.startTime,
    status: "Confirmed",
  });
  if (confirmed) {
    throw new AppError(409, "BOOKING_CONFLICT", "This slot is already booked");
  }

  const now = new Date();
  const appointment: AppointmentDocument = {
    bookingReference: bookingReference(slot.date),
    patientId,
    doctorId: slot.doctorId,
    slotId: slot._id as ObjectId,
    doctorName: slot.doctorName,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    fee: slot.fee,
    mode: slot.mode,
    status: "Pending",
    paymentStatus: "Unpaid",
    symptoms,
    medicalHistory,
    createdAt: now,
    updatedAt: now,
  };

  const result = await appointmentCollection.insertOne(appointment);
  return { ...appointment, _id: result.insertedId };
}

export async function listPatientAppointments(
  patientId: ObjectId,
): Promise<AppointmentDocument[]> {
  return appointmentCollection
    .find({ patientId })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function getPatientAppointment(
  patientId: ObjectId,
  appointmentId: ObjectId,
): Promise<AppointmentDocument | null> {
  return appointmentCollection.findOne({ _id: appointmentId, patientId });
}

export async function listDoctorQueue(
  doctorId: ObjectId,
  date?: string,
): Promise<AppointmentDocument[]> {
  const filter = date ? { doctorId, date } : { doctorId };
  return appointmentCollection
    .find(filter)
    .sort({ date: 1, startTime: 1 })
    .toArray();
}

const allowedNext: Record<AppointmentStatus, AppointmentStatus[]> = {
  Pending: ["Cancelled"],
  Confirmed: ["In-Progress"],
  "In-Progress": ["Completed"],
  Completed: [],
  Cancelled: [],
};

export async function updateAppointmentStatus(
  doctorId: ObjectId,
  appointmentId: ObjectId,
  status: AppointmentStatus,
): Promise<AppointmentDocument | null> {
  const appointment = await appointmentCollection.findOne({
    _id: appointmentId,
    doctorId,
  });
  if (!appointment) return null;
  if (!allowedNext[appointment.status].includes(status)) {
    throw new AppError(
      409,
      "APPOINTMENT_STATUS_INVALID",
      `Cannot move from ${appointment.status} to ${status}`,
    );
  }

  return appointmentCollection.findOneAndUpdate(
    { _id: appointmentId, doctorId },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function issuePrescription(
  doctorId: ObjectId,
  appointmentId: ObjectId,
  prescription: string,
  consultationNoteUrl?: string,
): Promise<AppointmentDocument | null> {
  return appointmentCollection.findOneAndUpdate(
    { _id: appointmentId, doctorId },
    {
      $set: {
        prescription,
        ...(consultationNoteUrl !== undefined ? { consultationNoteUrl } : {}),
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
}

export async function markAttendance(
  doctorId: ObjectId,
  appointmentId: ObjectId,
  attended: boolean,
): Promise<AppointmentDocument | null> {
  return appointmentCollection.findOneAndUpdate(
    { _id: appointmentId, doctorId },
    { $set: { attendance: attended, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function cancelPatientAppointment(
  patientId: ObjectId,
  appointmentId: ObjectId,
): Promise<AppointmentDocument | null> {
  const appointment = await appointmentCollection.findOne({
    _id: appointmentId,
    patientId,
  });
  if (!appointment) return null;
  if (appointment.status !== "Pending") {
    throw new AppError(
      409,
      "APPOINTMENT_NOT_CANCELLABLE",
      "Only pending appointments can be cancelled",
    );
  }

  return appointmentCollection.findOneAndUpdate(
    { _id: appointmentId, patientId },
    { $set: { status: "Cancelled", updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}
