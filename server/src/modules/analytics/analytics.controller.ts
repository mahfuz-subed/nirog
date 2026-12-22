import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { getDoctorByUserId } from "../doctor/doctor.service.js";
import { getAdminAnalytics, getOperatorAnalytics } from "./analytics.service.js";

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

export const getAdminStats = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    response.status(200).json({ data: await getAdminAnalytics() });
  },
);

export const getOperatorStats = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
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

    const rows = await getOperatorAnalytics(doctor._id);
    const totalRevenue = rows.reduce((sum, row) => sum + row.totalRevenue, 0);
    const totalAppointments = rows.reduce(
      (sum, row) => sum + row.appointmentCount,
      0,
    );
    const rated = rows.filter((row) => row.averageRating !== null);
    const averageRating =
      rated.length === 0
        ? null
        : Number(
            (
              rated.reduce((sum, row) => sum + (row.averageRating ?? 0), 0) /
              rated.length
            ).toFixed(2),
          );

    response.status(200).json({
      data: rows,
      meta: { totalRevenue, totalAppointments, averageRating },
    });
  },
);
