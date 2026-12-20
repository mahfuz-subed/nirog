import { Router } from "express";
import { body, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { submitContact } from "./contact.controller.js";

export const contactRoutes = Router();

const rules = [
  body("name").isString().notEmpty(),
  body("email").isEmail(),
  body("subject").isString().notEmpty(),
  body("message").isString().notEmpty(),
];

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid contact form data"));
    return;
  }
  next();
}

contactRoutes.post("/contact", rules, checkValidation, submitContact);
