import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  cancelPatientAppointment,
  createBooking,
  getPatientAppointment,
  listPatientAppointments,
} from "./appointment.service.js";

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

function patientId(response: Response): ObjectId {
  const user = response.locals.user as { id?: string } | undefined;
  if (!user?.id || !ObjectId.isValid(user.id)) {
    throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
  }
  return new ObjectId(user.id);
}

export const createAppointment = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const appointment = await createBooking(
      patientId(response),
      new ObjectId(request.body.slotId),
      request.body.symptoms,
      request.body.medicalHistory,
    );
    response.status(201).json({ data: appointment });
  },
);

export const listAppointments = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const appointments = await listPatientAppointments(patientId(response));
    response.status(200).json({ data: appointments });
  },
);

export const getAppointment = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const appointment = await getPatientAppointment(
      patientId(response),
      new ObjectId(request.params.id),
    );
    if (!appointment) {
      throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
    }
    response.status(200).json({ data: appointment });
  },
);

export const cancelAppointment = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const appointment = await cancelPatientAppointment(
      patientId(response),
      new ObjectId(request.params.id),
    );
    if (!appointment) {
      throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
    }
    response.status(200).json({ data: appointment });
  },
);
