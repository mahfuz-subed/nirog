import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  cancelAppointment,
  createAppointment,
  getAppointment,
  listAppointments,
} from "./appointment.controller.js";

export const appointmentRoutes = Router();

appointmentRoutes.use(attachSession, requireRole("patient"));

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid appointment data"));
    return;
  }
  next();
}

appointmentRoutes.post(
  "/",
  body("slotId").isMongoId(),
  body("symptoms").optional().isString(),
  body("medicalHistory").optional().isString(),
  checkValidation,
  createAppointment,
);
appointmentRoutes.get("/", listAppointments);
appointmentRoutes.get(
  "/:id",
  param("id").isMongoId(),
  checkValidation,
  getAppointment,
);
appointmentRoutes.patch(
  "/:id/cancel",
  param("id").isMongoId(),
  checkValidation,
  cancelAppointment,
);
