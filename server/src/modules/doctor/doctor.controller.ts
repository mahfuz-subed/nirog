import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  getDoctorByUserId,
  getPublicDoctorById,
  searchDoctors,
  upsertDoctorProfile,
  type DoctorProfileInput,
  type DoctorSearchFilters,
} from "./doctor.service.js";

function queryString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function queryNumber(value: unknown): number | undefined {
  const text = queryString(value);
  if (text === undefined) return undefined;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : undefined;
}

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

export const searchDoctorsHandler = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const filters: DoctorSearchFilters = {
      department: queryString(request.query.department),
      specialty: queryString(request.query.specialty),
      location: queryString(request.query.location),
      q: queryString(request.query.q),
      minFee: queryNumber(request.query.minFee),
      maxFee: queryNumber(request.query.maxFee),
      sort: queryString(request.query.sort) as DoctorSearchFilters["sort"],
    };

    const result = await searchDoctors(
      filters,
      queryNumber(request.query.page) ?? 1,
      queryNumber(request.query.pageSize) ?? 12,
    );
    response.status(200).json(result);
  },
);

export const getPublicDoctor = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const id = request.params.id;
    if (!ObjectId.isValid(id)) {
      throw new AppError(422, "VALIDATION_FAILED", "Invalid doctor id");
    }

    const doctor = await getPublicDoctorById(new ObjectId(id));
    if (!doctor) {
      throw new AppError(404, "DOCTOR_NOT_FOUND", "Doctor not found");
    }
    response.status(200).json({ data: doctor });
  },
);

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
