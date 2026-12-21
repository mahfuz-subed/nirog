import type { Collection, ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Unpaid" | "Paid";
export type ConsultationMode = "In-Person" | "Online";

export interface AppointmentDocument {
  _id?: ObjectId;
  bookingReference: string;
  patientId: ObjectId;
  doctorId: ObjectId;
  slotId: ObjectId;
  doctorName: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: ConsultationMode;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  symptoms?: string;
  medicalHistory?: string;
  attendance?: boolean;
  prescription?: string;
  consultationNoteUrl?: string;
  feedbackScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

const APPOINTMENT_COLLECTION = "appointments";

const database = await connectToDatabase();
export const appointmentCollection: Collection<AppointmentDocument> =
  database.collection<AppointmentDocument>(APPOINTMENT_COLLECTION);

export async function ensureAppointmentIndexes(): Promise<void> {
  await appointmentCollection.createIndex(
    { doctorId: 1, date: 1, startTime: 1 },
    {
      unique: true,
      partialFilterExpression: { status: "Confirmed" },
    },
  );
}
