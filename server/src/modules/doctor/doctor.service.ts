import { ObjectId, type Filter, type Sort } from "mongodb";
import { doctorCollection, type DoctorDocument } from "./doctor.model.js";

export interface DoctorSearchFilters {
  department?: string;
  specialty?: string;
  minFee?: number;
  maxFee?: number;
  location?: string;
  q?: string;
  sort?: "fee_asc" | "fee_desc" | "rating_desc" | "name_asc";
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildDoctorFilter(
  filters: DoctorSearchFilters,
): Filter<DoctorDocument> {
  const filter: Filter<DoctorDocument> = {
    isVerified: true,
    isSuspended: false,
  };

  if (filters.department) filter.department = filters.department;
  if (filters.specialty && !filters.department) {
    // Case-insensitive partial match on the department slug.
    // "cardio" -> "cardiology", "general medicine" -> "general-medicine".
    const slug = filters.specialty.trim().toLowerCase().replace(/\s+/g, "-");
    filter.department = { $regex: escapeRegex(slug), $options: "i" };
  }
  if (filters.location) {
    // Prefix match: "sylhet" finds "sylhet city" and "sylhet, bangladesh".
    filter.location = {
      $regex: `^${escapeRegex(filters.location.trim().toLowerCase())}`,
      $options: "i",
    };
  }
  if (filters.q) filter.name = { $regex: escapeRegex(filters.q), $options: "i" };

  if (filters.minFee !== undefined || filters.maxFee !== undefined) {
    filter.fee = {};
    if (filters.minFee !== undefined) filter.fee.$gte = filters.minFee;
    if (filters.maxFee !== undefined) filter.fee.$lte = filters.maxFee;
  }

  return filter;
}

function doctorSort(sort: DoctorSearchFilters["sort"]): Sort {
  switch (sort) {
    case "fee_asc":
      return { fee: 1 };
    case "fee_desc":
      return { fee: -1 };
    case "name_asc":
      return { name: 1 };
    default:
      return { rating: -1, name: 1 };
  }
}

export interface DoctorSearchResult {
  data: DoctorDocument[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export async function searchDoctors(
  filters: DoctorSearchFilters,
  page = 1,
  pageSize = 12,
): Promise<DoctorSearchResult> {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(50, Math.max(1, Math.floor(pageSize)));
  const filter = buildDoctorFilter(filters);

  const total = await doctorCollection.countDocuments(filter);
  const data = await doctorCollection
    .find(filter)
    .sort(doctorSort(filters.sort))
    .skip((safePage - 1) * safePageSize)
    .limit(safePageSize)
    .toArray();

  return {
    data,
    meta: {
      page: safePage,
      pageSize: safePageSize,
      total,
      totalPages: Math.ceil(total / safePageSize),
    },
  };
}

export interface DoctorProfileInput {
  name: string;
  department: string;
  location: string;
  clinicAffiliation: string;
  fee: number;
  qualification: string;
  registrationNumber: string;
  bio?: string;
  profileImage?: string;
  licenseDocumentUrl?: string;
}

export async function getPublicDoctorById(
  doctorId: ObjectId,
): Promise<DoctorDocument | null> {
  return doctorCollection.findOne({
    _id: doctorId,
    isVerified: true,
    isSuspended: false,
  });
}

export async function getDoctorByUserId(
  userId: ObjectId,
): Promise<DoctorDocument | null> {
  return doctorCollection.findOne({ userId });
}

export async function upsertDoctorProfile(
  userId: ObjectId,
  input: DoctorProfileInput,
): Promise<DoctorDocument | null> {
  const now = new Date();

  return doctorCollection.findOneAndUpdate(
    { userId },
    {
      $set: {
        name: input.name,
        department: input.department,
        location: input.location.trim().toLowerCase(),
        clinicAffiliation: input.clinicAffiliation,
        fee: input.fee,
        qualification: input.qualification,
        registrationNumber: input.registrationNumber,
        ...(input.bio !== undefined ? { bio: input.bio } : {}),
        ...(input.profileImage !== undefined
          ? { profileImage: input.profileImage }
          : {}),
        ...(input.licenseDocumentUrl !== undefined
          ? { licenseDocumentUrl: input.licenseDocumentUrl }
          : {}),
        updatedAt: now,
      },
      $setOnInsert: {
        userId,
        isVerified: false,
        isSuspended: false,
        createdAt: now,
      },
    },
    { upsert: true, returnDocument: "after" },
  );
}
