import type { Collection, ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";

export interface DoctorDocument {
  _id?: ObjectId;
  userId: ObjectId;
  name: string;
  department: string;
  location: string;
  clinicAffiliation: string;
  bio?: string;
  fee: number;
  rating?: number;
  qualification: string;
  registrationNumber: string;
  profileImage?: string;
  licenseDocumentUrl?: string;
  isVerified: boolean;
  isSuspended: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DOCTOR_COLLECTION = "doctors";

const database = await connectToDatabase();
export const doctorCollection: Collection<DoctorDocument> =
  database.collection<DoctorDocument>(DOCTOR_COLLECTION);

export async function ensureDoctorIndexes(): Promise<void> {
  await doctorCollection.createIndex({ userId: 1 }, { unique: true });
  await doctorCollection.createIndex({
    isVerified: 1,
    isSuspended: 1,
    department: 1,
    location: 1,
    fee: 1,
  });
}
