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
  updateMySlot,
} from "./slot.controller.js";

export const slotRoutes = Router();

slotRoutes.use(attachSession, requireRole("operator"));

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

const slotRules = [
  body("date").matches(/^\d{4}-\d{2}-\d{2}$/),
  body("startTime").matches(/^\d{2}:\d{2}$/),
  body("endTime").matches(/^\d{2}:\d{2}$/),
  body("fee").isFloat({ min: 0 }),
  body("mode").isIn(["In-Person", "Online"]),
];

slotRoutes.get(
  "/",
  query("date").optional().matches(/^\d{4}-\d{2}-\d{2}$/),
  checkValidation,
  listMySlots,
);
slotRoutes.post("/", slotRules, checkValidation, createMySlot);
slotRoutes.patch(
  "/:id",
  param("id").isMongoId(),
  slotRules,
  checkValidation,
  updateMySlot,
);
slotRoutes.delete("/:id", param("id").isMongoId(), checkValidation, deleteMySlot);
