import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { appointmentCollection } from "../appointment/appointment.model.js";
import { slotCollection, type SlotDocument } from "./slot.model.js";

export interface SlotInput {
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
}

function overlaps(
  start: string,
  end: string,
  other: SlotDocument,
): boolean {
  return start < other.endTime && end > other.startTime;
}

async function rejectOverlap(
  doctorId: ObjectId,
  input: SlotInput,
  ignoreId?: ObjectId,
): Promise<void> {
  const sameDay = await slotCollection.find({ doctorId, date: input.date }).toArray();
  const conflict = sameDay.some(
    (slot) =>
      (!ignoreId || !slot._id?.equals(ignoreId)) &&
      overlaps(input.startTime, input.endTime, slot),
  );

  if (conflict) {
    throw new AppError(409, "SLOT_CONFLICT", "A slot already exists at this time");
  }
}

export async function listSlots(
  doctorId: ObjectId,
  date?: string,
): Promise<SlotDocument[]> {
  const filter = date ? { doctorId, date } : { doctorId };
  return slotCollection.find(filter).sort({ date: 1, startTime: 1 }).toArray();
}

export async function listPublicSlots(
  doctorId: ObjectId,
  date?: string,
): Promise<SlotDocument[]> {
  const filter = date ? { doctorId, date } : { doctorId };
  const slots = await slotCollection
    .find(filter)
    .sort({ date: 1, startTime: 1 })
    .toArray();

  const booked = await appointmentCollection
    .find({ doctorId, status: "Confirmed" })
    .toArray();
  const bookedKeys = new Set(
    booked.map((appointment) => `${appointment.date}|${appointment.startTime}`),
  );

  return slots.filter((slot) => !bookedKeys.has(`${slot.date}|${slot.startTime}`));
}

export async function createSlot(
  doctorId: ObjectId,
  doctorName: string,
  clinicAffiliation: string,
  input: SlotInput,
): Promise<SlotDocument> {
  if (input.startTime >= input.endTime) {
    throw new AppError(422, "VALIDATION_FAILED", "End time must be after start time");
  }

  await rejectOverlap(doctorId, input);

  const now = new Date();
  const slot: SlotDocument = {
    doctorId,
    doctorName,
    clinicAffiliation,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    fee: input.fee,
    mode: input.mode,
    createdAt: now,
    updatedAt: now,
  };

  const result = await slotCollection.insertOne(slot);
  return { ...slot, _id: result.insertedId };
}

export async function updateSlot(
  doctorId: ObjectId,
  slotId: ObjectId,
  input: SlotInput,
): Promise<SlotDocument | null> {
  if (input.startTime >= input.endTime) {
    throw new AppError(422, "VALIDATION_FAILED", "End time must be after start time");
  }

  const existing = await slotCollection.findOne({ _id: slotId, doctorId });
  if (!existing) return null;

  await rejectOverlap(doctorId, input, slotId);

  const updated = await slotCollection.findOneAndUpdate(
    { _id: slotId, doctorId },
    {
      $set: {
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        fee: input.fee,
        mode: input.mode,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
  return updated;
}

export async function deleteSlot(
  doctorId: ObjectId,
  slotId: ObjectId,
): Promise<boolean> {
  const result = await slotCollection.deleteOne({ _id: slotId, doctorId });
  return result.deletedCount === 1;
}
