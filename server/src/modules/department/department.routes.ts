import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  createDepartmentHandler,
  listDepartmentsHandler,
  updateDepartmentHandler,
} from "./department.controller.js";

export const departmentRoutes = Router();

departmentRoutes.use(attachSession, requireRole("admin"));

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid department data"));
    return;
  }
  next();
}

const createRules = [
  body("name").isString().trim().notEmpty().isLength({ max: 80 }),
  body("slug")
    .isString()
    .trim()
    .matches(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/)
    .isLength({ max: 80 }),
  body("description").isString().trim().notEmpty().isLength({ max: 300 }),
  body("icon").isString().trim().notEmpty().isLength({ max: 60 }),
  body("isActive").optional().isBoolean(),
];

const updateRules = [
  param("id").isMongoId(),
  body("name").optional().isString().trim().notEmpty().isLength({ max: 80 }),
  body("description")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 300 }),
  body("icon").optional().isString().trim().notEmpty().isLength({ max: 60 }),
  body("isActive").optional().isBoolean(),
];

departmentRoutes.get("/", listDepartmentsHandler);
departmentRoutes.post(
  "/",
  createRules,
  checkValidation,
  createDepartmentHandler,
);
departmentRoutes.patch(
  "/:id",
  updateRules,
  checkValidation,
  updateDepartmentHandler,
);
