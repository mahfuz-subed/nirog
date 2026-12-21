import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { getDoctorByUserId } from "../doctor/doctor.service.js";
import {
  createSlot,
  deleteSlot,
  listPublicSlots,
  listSlots,
  updateSlot,
  type SlotInput,
} from "./slot.service.js";

type AsyncHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => Promise<void>;

function asyncHandler(handler: AsyncHandler) {
  return (request: Request, response: Response, next: NextFunction): void => {
    handler(request, response, next).catch(next);
  };
}

async function actor(response: Response): Promise<{
  doctorId: ObjectId;
  doctorName: string;
  clinicAffiliation: string;
}> {
  const user = response.locals.user as { id?: string } | undefined;
  if (!user?.id || !ObjectId.isValid(user.id)) {
    throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
  }

  const doctor = await getDoctorByUserId(new ObjectId(user.id));
  if (!doctor?._id) {
    throw new AppError(
      404,
      "DOCTOR_PROFILE_NOT_FOUND",
      "Create your doctor profile first",
    );
  }

  return {
    doctorId: doctor._id,
    doctorName: doctor.name,
    clinicAffiliation: doctor.clinicAffiliation,
  };
}

function slotInput(request: Request): SlotInput {
  return {
    date: request.body.date,
    startTime: request.body.startTime,
    endTime: request.body.endTime,
    fee: request.body.fee,
    mode: request.body.mode,
  };
}

export const listPublic = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const doctorId = request.query.doctorId;
    if (typeof doctorId !== "string" || !ObjectId.isValid(doctorId)) {
      throw new AppError(422, "VALIDATION_FAILED", "Invalid doctor id");
    }
    const date = typeof request.query.date === "string" ? request.query.date : undefined;
    const slots = await listPublicSlots(new ObjectId(doctorId), date);
    response.status(200).json({ data: slots });
  },
);

export const listMySlots = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { doctorId } = await actor(response);
    const date = typeof request.query.date === "string" ? request.query.date : undefined;
    response.status(200).json({ data: await listSlots(doctorId, date) });
  },
);

export const createMySlot = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { doctorId, doctorName, clinicAffiliation } = await actor(response);
    const slot = await createSlot(
      doctorId,
      doctorName,
      clinicAffiliation,
      slotInput(request),
    );
    response.status(201).json({ data: slot });
  },
);

export const updateMySlot = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { doctorId } = await actor(response);
    const id = new ObjectId(request.params.id);
    const slot = await updateSlot(doctorId, id, slotInput(request));
    if (!slot) {
      throw new AppError(404, "SLOT_NOT_FOUND", "Slot not found");
    }
    response.status(200).json({ data: slot });
  },
);

export const deleteMySlot = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const { doctorId } = await actor(response);
    const removed = await deleteSlot(doctorId, new ObjectId(request.params.id));
    if (!removed) {
      throw new AppError(404, "SLOT_NOT_FOUND", "Slot not found");
    }
    response.status(204).end();
  },
);
