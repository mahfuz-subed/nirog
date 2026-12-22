import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  listAllUsers,
  listBookings,
  listPending,
  listTransactions,
  reviewDoctor,
  setUserRole,
  suspendUser,
} from "./admin.controller.js";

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

adminRoutes.get("/users", listAllUsers);
adminRoutes.get("/bookings", listBookings);
adminRoutes.get("/transactions", listTransactions);
adminRoutes.patch(
  "/users/:id/role",
  param("id").isMongoId(),
  body("role").isIn(["patient", "operator", "admin"]),
  checkValidation,
  setUserRole,
);
adminRoutes.patch(
  "/users/:id/suspend",
  param("id").isMongoId(),
  body("isSuspended").isBoolean(),
  checkValidation,
  suspendUser,
);
adminRoutes.get("/doctors/pending", listPending);
adminRoutes.patch(
  "/doctors/:id/verify",
  body("isVerified").isBoolean(),
  checkValidation,
  reviewDoctor,
);
