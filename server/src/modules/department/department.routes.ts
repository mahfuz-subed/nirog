import { Router } from "express";
import { body, param, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  createDepartmentHandler,
  listActiveDepartmentsHandler,
  listDepartmentsHandler,
  updateDepartmentHandler,
} from "./department.controller.js";

export const publicDepartmentRoutes = Router();
publicDepartmentRoutes.get("/", listActiveDepartmentsHandler);

export const departmentRoutes = Router();

departmentRoutes.use(attachSession, requireRole("admin"));

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  const errors = validationResult(request);
  if (!errors.isEmpty()) {
    const details = errors
      .array()
      .slice(0, 2)
      .map((entry) =>
        "path" in entry ? `${entry.path}: ${entry.msg}` : entry.msg,
      )
      .join("; ");
    next(
      new AppError(
        422,
        "VALIDATION_FAILED",
        `Invalid department data — ${details}`,
      ),
    );
    return;
  }
  next();
}

const createRules = [
  body("name")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("name is required")
    .isLength({ max: 80 })
    .withMessage("name must be 80 characters or fewer"),
  body("slug")
    .isString()
    .trim()
    .matches(/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/)
    .withMessage("slug may contain only letters, numbers and hyphens")
    .isLength({ max: 80 })
    .withMessage("slug must be 80 characters or fewer"),
  body("description")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("description is required")
    .isLength({ max: 300 })
    .withMessage("description must be 300 characters or fewer"),
  body("icon")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("icon is required")
    .isLength({ max: 60 })
    .withMessage("icon must be 60 characters or fewer"),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be true or false"),
];

const updateRules = [
  param("id").isMongoId().withMessage("id must be a valid id"),
  body("name")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("name is required")
    .isLength({ max: 80 })
    .withMessage("name must be 80 characters or fewer"),
  body("description")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("description is required")
    .isLength({ max: 300 })
    .withMessage("description must be 300 characters or fewer"),
  body("icon")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("icon is required")
    .isLength({ max: 60 })
    .withMessage("icon must be 60 characters or fewer"),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be true or false"),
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
