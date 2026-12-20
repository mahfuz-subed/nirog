import type { Collection, ObjectId } from "mongodb";
import { connectToDatabase } from "../../db/mongo.js";

export interface ContactTicket {
  _id?: ObjectId;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: Date;
}

const database = await connectToDatabase();
export const contactCollection: Collection<ContactTicket> =
  database.collection<ContactTicket>("contact");
