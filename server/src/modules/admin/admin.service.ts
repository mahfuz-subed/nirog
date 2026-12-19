import type { ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";
import {
  doctorCollection,
  type DoctorDocument,
} from "../doctor/doctor.model.js";

interface UserVerificationFields {
  _id: ObjectId;
  isVerified?: boolean;
}

const database = await connectToDatabase();
const userCollection = database.collection<UserVerificationFields>("user");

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
