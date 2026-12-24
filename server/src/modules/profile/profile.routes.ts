import express, { Router } from "express";
import { body, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { updateProfile, uploadAvatar } from "./profile.controller.js";

export const profileRoutes = Router();

profileRoutes.use(attachSession);

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid profile data"));
    return;
  }
  next();
}

profileRoutes.patch(
  "/",
  body("name").optional().isString().trim().notEmpty().isLength({ max: 80 }),
  body("bio").optional().isString().trim().isLength({ max: 500 }),
  body("phone").optional().isString().trim().isLength({ max: 30 }),
  checkValidation,
  updateProfile,
);

const readImage = express.raw({ type: "image/*", limit: "2mb" });

export function acceptImage(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  readImage(request, response, (error?: unknown) => {
    if (error) {
      next(
        new AppError(422, "VALIDATION_FAILED", "Image must be 2 MB or smaller"),
      );
      return;
    }
    next();
  });
}

profileRoutes.post("/avatar", acceptImage, uploadAvatar);
