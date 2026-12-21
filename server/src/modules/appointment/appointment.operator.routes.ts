import { Router } from "express";
import { body, param, query, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  getQueue,
  setAttendance,
  setPrescription,
  setStatus,
} from "./appointment.operator.controller.js";

export const operatorAppointmentRoutes = Router();

const guard = [attachSession, requireRole("operator")];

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

operatorAppointmentRoutes.get(
  "/queue",
  guard,
  query("date").optional().matches(/^\d{4}-\d{2}-\d{2}$/),
  checkValidation,
  getQueue,
);
operatorAppointmentRoutes.patch(
  "/:id/status",
  guard,
  param("id").isMongoId(),
  body("status").isIn(["In-Progress", "Completed"]),
  checkValidation,
  setStatus,
);
operatorAppointmentRoutes.patch(
  "/:id/attendance",
  guard,
  param("id").isMongoId(),
  body("attended").isBoolean(),
  checkValidation,
  setAttendance,
);
operatorAppointmentRoutes.patch(
  "/:id/prescription",
  guard,
  param("id").isMongoId(),
  body("prescription").isString().notEmpty(),
  body("consultationNoteUrl").optional().isString(),
  checkValidation,
  setPrescription,
);
