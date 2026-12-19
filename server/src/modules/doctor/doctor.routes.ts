import { Router } from "express";
import { body, validationResult } from "express-validator";
import { AppError } from "../../middlewares/error.js";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import { getMyDoctorProfile, saveMyDoctorProfile } from "./doctor.controller.js";

export const doctorRoutes = Router();

doctorRoutes.use(attachSession);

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

function checkValidation(
  request: import("express").Request,
  _response: import("express").Response,
  next: import("express").NextFunction,
): void {
  if (!validationResult(request).isEmpty()) {
    next(new AppError(422, "VALIDATION_FAILED", "Invalid profile data"));
    return;
  }
  next();
}

doctorRoutes.get("/me", requireRole("operator"), getMyDoctorProfile);
doctorRoutes.post(
  "/me",
  requireRole("operator"),
  profileRules,
  checkValidation,
  saveMyDoctorProfile,
);
doctorRoutes.patch(
  "/me",
  requireRole("operator"),
  profileRules,
  checkValidation,
  saveMyDoctorProfile,
);
