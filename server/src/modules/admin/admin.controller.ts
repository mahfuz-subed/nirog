import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  changeUserRole,
  listAllBookings,
  listAllTransactions,
  listPendingDoctors,
  listUsers,
  setDoctorVerification,
  setUserSuspended,
} from "./admin.service.js";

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

export const setUserRole = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const actor = response.locals.user as { id?: string } | undefined;
    if (!actor?.id || !ObjectId.isValid(actor.id)) {
      throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
    }

    const user = await changeUserRole(
      new ObjectId(actor.id),
      new ObjectId(request.params.id),
      request.body.role,
    );
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    response.status(200).json({ data: user });
  },
);

export const suspendUser = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const actor = response.locals.user as { id?: string } | undefined;
    if (!actor?.id || !ObjectId.isValid(actor.id)) {
      throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
    }

    const user = await setUserSuspended(
      new ObjectId(actor.id),
      new ObjectId(request.params.id),
      request.body.isSuspended,
    );
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    response.status(200).json({ data: user });
  },
);

export const listAllUsers = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const { users, counts } = await listUsers();
    response.status(200).json({
      data: users,
      meta: { total: users.length, counts },
    });
  },
);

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

export const listBookings = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const bookings = await listAllBookings();
    response.status(200).json({
      data: bookings,
      meta: { count: bookings.length },
    });
  },
);

export const listTransactions = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const transactions = await listAllTransactions();
    const paid = transactions.filter(
      (transaction) => transaction.paymentStatus === "Paid",
    );
    response.status(200).json({
      data: transactions,
      meta: {
        count: transactions.length,
        paidCount: paid.length,
        paidTotal: paid.reduce(
          (total, transaction) => total + transaction.amount,
          0,
        ),
      },
    });
  },
);
