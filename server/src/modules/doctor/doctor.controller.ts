import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  getDoctorByUserId,
  upsertDoctorProfile,
  type DoctorProfileInput,
} from "./doctor.service.js";

type AsyncHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => Promise<void>;

function asyncHandler(handler: AsyncHandler) {
  return (request: Request, response: Response, next: NextFunction): void => {
    handler(request, response, next).catch(next);
  };
}

function actorId(response: Response): ObjectId {
  const user = response.locals.user as { id?: string } | undefined;
  if (!user?.id || !ObjectId.isValid(user.id)) {
    throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
  }
  return new ObjectId(user.id);
}

export const getMyDoctorProfile = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const doctor = await getDoctorByUserId(actorId(response));
    if (!doctor) {
      throw new AppError(
        404,
        "DOCTOR_PROFILE_NOT_FOUND",
        "Doctor profile not found",
      );
    }
    response.status(200).json({ data: doctor });
  },
);

export const saveMyDoctorProfile = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const input: DoctorProfileInput = {
      name: request.body.name,
      department: request.body.department,
      location: request.body.location,
      clinicAffiliation: request.body.clinicAffiliation,
      fee: request.body.fee,
      qualification: request.body.qualification,
      registrationNumber: request.body.registrationNumber,
      bio: request.body.bio,
      profileImage: request.body.profileImage,
      licenseDocumentUrl: request.body.licenseDocumentUrl,
    };

    const doctor = await upsertDoctorProfile(actorId(response), input);
    response.status(200).json({ data: doctor });
  },
);
