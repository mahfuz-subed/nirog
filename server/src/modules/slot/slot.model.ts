import type { Collection, ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";

export interface SlotDocument {
  _id?: ObjectId;
  doctorId: ObjectId;
  doctorName: string;
  clinicAffiliation: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  createdAt: Date;
  updatedAt: Date;
}

const SLOT_COLLECTION = "slots";

const database = await connectToDatabase();
export const slotCollection: Collection<SlotDocument> =
  database.collection<SlotDocument>(SLOT_COLLECTION);

export async function ensureSlotIndexes(): Promise<void> {
  await slotCollection.createIndex(
    { doctorId: 1, date: 1, startTime: 1 },
    { unique: true },
  );
}
