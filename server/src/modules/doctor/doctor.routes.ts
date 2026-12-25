import { Router } from "express";
import { body, param, query, validationResult } from "express-validator";
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import {
  getMyDoctorProfile,
  getPublicDoctor,
  saveMyDoctorProfile,
  searchDoctorsHandler,
} from "./doctor.controller.js";

export const doctorRoutes = Router();

function checkValidation(
  request: Request,
  _response: Response,
  next: NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid request data"));
    return;
  }
  next();
}

const searchQueryRules = [
  query("department").optional().isString(),
  query("specialty").optional().isString(),
  query("location").optional().isString(),
  query("q").optional().isString(),
  query("minFee").optional().isFloat({ min: 0 }),
  query("maxFee").optional().isFloat({ min: 0 }),
  query("page").optional().isInt({ min: 1 }),
  query("pageSize").optional().isInt({ min: 1, max: 50 }),
  query("sort")
    .optional()
    .isIn(["fee_asc", "fee_desc", "rating_desc", "name_asc"]),
];

// Public route: placed before attachSession so no session lookup is needed.
doctorRoutes.get("/", searchQueryRules, checkValidation, searchDoctorsHandler);

const guard = [attachSession, requireRole("operator")];

const profileRules = [
  body("name").isString().notEmpty(),
  body("department").isString().notEmpty(),
  body("location").isString().notEmpty(),
  body("clinicAffiliation").isString().notEmpty(),
  body("fee").isFloat({ min: 0 }),
  body("qualification").isString().notEmpty(),
  body("registrationNumber").isString().notEmpty(),
  body("bio").optional().isString(),
  body("profileImage").optional().isString(),
  body("licenseDocumentUrl").optional().isString(),
];

doctorRoutes.get("/me", guard, getMyDoctorProfile);
doctorRoutes.post(
  "/me",
  guard,
  profileRules,
  checkValidation,
  saveMyDoctorProfile,
);
doctorRoutes.patch(
  "/me",
  guard,
  profileRules,
  checkValidation,
  saveMyDoctorProfile,
);

// Public detail route comes after /me so "me" is never treated as an id.
doctorRoutes.get(
  "/:id",
  param("id").isMongoId(),
  checkValidation,
  getPublicDoctor,
);
