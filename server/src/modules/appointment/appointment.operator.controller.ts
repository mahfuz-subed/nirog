import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { getDoctorByUserId } from "../doctor/doctor.service.js";
import {
  issuePrescription,
  listDoctorQueue,
  markAttendance,
  updateAppointmentStatus,
} from "./appointment.service.js";
import type { AppointmentStatus } from "./appointment.model.js";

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

async function doctorIdFromSession(response: Response): Promise<ObjectId> {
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
  return doctor._id;
}

function notFound(): AppError {
  return new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
}

export const getQueue = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const date = typeof request.query.date === "string" ? request.query.date : undefined;
    const appointments = await listDoctorQueue(
      await doctorIdFromSession(response),
      date,
    );
    response.status(200).json({ data: appointments });
  },
);

export const setStatus = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const appointment = await updateAppointmentStatus(
      await doctorIdFromSession(response),
      new ObjectId(request.params.id),
      request.body.status as AppointmentStatus,
    );
    if (!appointment) throw notFound();
    response.status(200).json({ data: appointment });
  },
);

export const setAttendance = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const appointment = await markAttendance(
      await doctorIdFromSession(response),
      new ObjectId(request.params.id),
      request.body.attended,
    );
    if (!appointment) throw notFound();
    response.status(200).json({ data: appointment });
  },
);

export const setPrescription = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const appointment = await issuePrescription(
      await doctorIdFromSession(response),
      new ObjectId(request.params.id),
      request.body.prescription,
      request.body.consultationNoteUrl,
    );
    if (!appointment) throw notFound();
    response.status(200).json({ data: appointment });
  },
);
