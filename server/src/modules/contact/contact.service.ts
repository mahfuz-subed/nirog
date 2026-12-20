import { contactCollection, type ContactTicket } from "./contact.model.js";

export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function createContact(input: ContactInput): Promise<ContactTicket> {
  const ticket: ContactTicket = { ...input, createdAt: new Date() };
  const result = await contactCollection.insertOne(ticket);
  return { ...ticket, _id: result.insertedId };
}
