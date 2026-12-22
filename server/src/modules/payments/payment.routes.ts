import { Router } from "express";
import { body, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import { initPayment, listHistory } from "./payment.controller.js";

export const paymentRoutes = Router();

const guard = [attachSession, requireRole("patient")];

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid payment data"));
    return;
  }
  next();
}

paymentRoutes.get("/history", guard, listHistory);

paymentRoutes.post(
  "/init",
  guard,
  body("appointmentId").isMongoId(),
  checkValidation,
  initPayment,
);
