import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { connectToDatabase } from "../../db/mongo.js";
import {
  appointmentCollection,
  type AppointmentDocument,
} from "../appointment/appointment.model.js";
import {
  doctorCollection,
  type DoctorDocument,
} from "../doctor/doctor.model.js";
import {
  transactionCollection,
  type TransactionDocument,
} from "../payments/transaction.model.js";

export interface AdminBookingView extends AppointmentDocument {
  patientName?: string;
  patientEmail?: string;
}

export interface AdminTransactionView extends TransactionDocument {
  patientName?: string;
  patientEmail?: string;
}

interface UserRecord {
  _id: ObjectId;
  name?: string;
  email: string;
  role?: string;
  isVerified?: boolean;
  isSuspended?: boolean;
  createdAt?: Date;
}

export interface AdminUserView {
  _id: ObjectId;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  isSuspended: boolean;
  createdAt: Date | null;
}

const database = await connectToDatabase();
const userCollection = database.collection<UserRecord>("user");

function toAdminUserView(doc: UserRecord): AdminUserView {
  return {
    _id: doc._id,
    name: doc.name ?? "",
    email: doc.email,
    role: doc.role ?? "patient",
    isVerified: Boolean(doc.isVerified),
    isSuspended: Boolean(doc.isSuspended),
    createdAt: doc.createdAt ?? null,
  };
}

export async function changeUserRole(
  actorId: ObjectId,
  targetId: ObjectId,
  role: "patient" | "operator" | "admin",
): Promise<AdminUserView | null> {
  if (actorId.equals(targetId)) {
    throw new AppError(403, "SELF_ROLE_CHANGE", "You cannot change your own role");
  }

  const updated = await userCollection.findOneAndUpdate(
    { _id: targetId },
    { $set: { role } },
    { returnDocument: "after" },
  );
  return updated ? toAdminUserView(updated) : null;
}

export async function setUserSuspended(
  actorId: ObjectId,
  targetId: ObjectId,
  isSuspended: boolean,
): Promise<AdminUserView | null> {
  if (actorId.equals(targetId)) {
    throw new AppError(403, "SELF_SUSPEND", "You cannot suspend your own account");
  }

  const updated = await userCollection.findOneAndUpdate(
    { _id: targetId },
    { $set: { isSuspended } },
    { returnDocument: "after" },
  );
  await doctorCollection.updateOne(
    { userId: targetId },
    { $set: { isSuspended } },
  );
  return updated ? toAdminUserView(updated) : null;
}

export async function listUsers(): Promise<{
  users: AdminUserView[];
  counts: { patient: number; operator: number; admin: number };
}> {
  const docs = await userCollection
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          isVerified: 1,
          isSuspended: 1,
          createdAt: 1,
        },
      },
    )
    .sort({ createdAt: -1 })
    .toArray();

  const users = docs.map(toAdminUserView);

  const counts = { patient: 0, operator: 0, admin: 0 };
  for (const user of users) {
    if (user.role === "operator") counts.operator += 1;
    else if (user.role === "admin") counts.admin += 1;
    else counts.patient += 1;
  }

  return { users, counts };
}

export async function listPendingDoctors(): Promise<DoctorDocument[]> {
  return doctorCollection
    .find({ isVerified: false })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function setDoctorVerification(
  doctorId: ObjectId,
  isVerified: boolean,
): Promise<DoctorDocument | null> {
  const doctor = await doctorCollection.findOneAndUpdate(
    { _id: doctorId },
    { $set: { isVerified, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!doctor) return null;

  await userCollection.updateOne(
    { _id: doctor.userId },
    { $set: { isVerified } },
  );

  return doctor;
}

export async function listAllBookings(): Promise<AdminBookingView[]> {
  return appointmentCollection
    .aggregate<AdminBookingView>([
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "user",
          localField: "patientId",
          foreignField: "_id",
          as: "patient",
        },
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          patientName: "$patient.name",
          patientEmail: "$patient.email",
        },
      },
      { $project: { patient: 0 } },
    ])
    .toArray();
}

export async function listAllTransactions(): Promise<AdminTransactionView[]> {
  return transactionCollection
    .aggregate<AdminTransactionView>([
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "user",
          localField: "patientId",
          foreignField: "_id",
          as: "patient",
        },
      },
      { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          patientName: "$patient.name",
          patientEmail: "$patient.email",
        },
      },
      { $project: { patient: 0 } },
    ])
    .toArray();
}
