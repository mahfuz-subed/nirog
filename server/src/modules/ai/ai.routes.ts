import { Router } from "express";
import { body, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import { chat } from "./ai.controller.js";

export const aiRoutes = Router();

aiRoutes.use(attachSession, requireRole("patient"));

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid chat message"));
    return;
  }
  next();
}

aiRoutes.post(
  "/chat",
  body("message").isString().trim().notEmpty().isLength({ max: 1000 }),
  checkValidation,
  chat,
);
