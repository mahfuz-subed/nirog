import type { Collection, ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";

export type TransactionStatus = "Paid" | "Unpaid" | "Failed" | "Cancelled";

export interface TransactionDocument {
  _id?: ObjectId;
  appointmentId: ObjectId;
  bookingReference: string;
  patientId: ObjectId;
  gateway: "stripe";
  transactionId: string;
  amount: number;
  paymentStatus: TransactionStatus;
  paidAt?: Date;
  createdAt: Date;
}

const TRANSACTION_COLLECTION = "transactions";

const database = await connectToDatabase();
export const transactionCollection: Collection<TransactionDocument> =
  database.collection<TransactionDocument>(TRANSACTION_COLLECTION);

export async function ensureTransactionIndexes(): Promise<void> {
  await transactionCollection.createIndex(
    { gateway: 1, transactionId: 1 },
    { unique: true },
  );
  await transactionCollection.createIndex({ bookingReference: 1 });
}
