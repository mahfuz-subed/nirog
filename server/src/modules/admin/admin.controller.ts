import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { listPendingDoctors, setDoctorVerification } from "./admin.service.js";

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

export const listPending = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const doctors = await listPendingDoctors();
    response.status(200).json({
      data: doctors,
      meta: { count: doctors.length },
    });
  },
);

export const reviewDoctor = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const id = request.params.id;
    if (!ObjectId.isValid(id)) {
      throw new AppError(422, "VALIDATION_FAILED", "Invalid doctor id");
    }

    const doctor = await setDoctorVerification(
      new ObjectId(id),
      request.body.isVerified,
    );
    if (!doctor) {
      throw new AppError(404, "DOCTOR_NOT_FOUND", "Doctor not found");
    }

    response.status(200).json({ data: doctor });
  },
);
