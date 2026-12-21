import { Router } from "express";
import { body, param, query, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  createMySlot,
  deleteMySlot,
  listMySlots,
  listPublic,
  updateMySlot,
} from "./slot.controller.js";

export const slotRoutes = Router();

const guard = [attachSession, requireRole("operator")];

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid slot data"));
    return;
  }
  next();
}

function todayInDhaka(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

const slotRules = [
  body("date")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .custom((value: string) => {
      if (value < todayInDhaka()) {
        throw new Error("Date cannot be in the past");
      }
      return true;
    }),
  body("startTime").matches(/^\d{2}:\d{2}$/),
  body("endTime").matches(/^\d{2}:\d{2}$/),
  body("fee").isFloat({ min: 0 }),
  body("mode").isIn(["In-Person", "Online"]),
];

slotRoutes.get(
  "/public",
  query("doctorId").isMongoId(),
  query("date").optional().matches(/^\d{4}-\d{2}-\d{2}$/),
  checkValidation,
  listPublic,
);

slotRoutes.get(
  "/",
  guard,
  query("date").optional().matches(/^\d{4}-\d{2}-\d{2}$/),
  checkValidation,
  listMySlots,
);
slotRoutes.post("/", guard, slotRules, checkValidation, createMySlot);
slotRoutes.patch(
  "/:id",
  guard,
  param("id").isMongoId(),
  slotRules,
  checkValidation,
  updateMySlot,
);
slotRoutes.delete(
  "/:id",
  guard,
  param("id").isMongoId(),
  checkValidation,
  deleteMySlot,
);
