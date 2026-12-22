import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import { createCheckoutSession, listMyTransactions } from "./payment.service.js";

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

export const listHistory = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const user = response.locals.user as { id?: string } | undefined;
    if (!user?.id || !ObjectId.isValid(user.id)) {
      throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
    }
    const transactions = await listMyTransactions(new ObjectId(user.id));
    response.status(200).json({ data: transactions });
  },
);

export const initPayment = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const user = response.locals.user as { id?: string } | undefined;
    if (!user?.id || !ObjectId.isValid(user.id)) {
      throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
    }

    const url = await createCheckoutSession(
      new ObjectId(user.id),
      new ObjectId(request.body.appointmentId),
    );
    response.status(200).json({ data: { url } });
  },
);
