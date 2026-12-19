import { Router } from "express";
import { body, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import { listPending, reviewDoctor } from "./admin.controller.js";

export const adminRoutes = Router();

adminRoutes.use(attachSession, requireRole("admin"));

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid verification data"));
    return;
  }
  next();
}

adminRoutes.get("/doctors/pending", listPending);
adminRoutes.patch(
  "/doctors/:id/verify",
  body("isVerified").isBoolean(),
  checkValidation,
  reviewDoctor,
);
