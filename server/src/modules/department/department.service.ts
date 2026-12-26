import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  departmentCollection,
  type DepartmentDocument,
} from "./department.model.js";

export interface DepartmentInput {
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive?: boolean;
}

export interface DepartmentUpdate {
  name?: string;
  description?: string;
  icon?: string;
  isActive?: boolean;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function duplicateSlugError(): AppError {
  return new AppError(
    409,
    "DEPARTMENT_EXISTS",
    "A department with this slug already exists",
  );
}

export async function listDepartments(): Promise<DepartmentDocument[]> {
  return departmentCollection.find({}).sort({ name: 1 }).toArray();
}

export async function listActiveDepartments(): Promise<DepartmentDocument[]> {
  return departmentCollection
    .find({ isActive: true })
    .sort({ name: 1 })
    .toArray();
}

export async function createDepartment(
  input: DepartmentInput,
): Promise<DepartmentDocument> {
  const slug = input.slug.trim().toLowerCase();
  const existing = await departmentCollection.findOne({ slug });
  if (existing) {
    throw duplicateSlugError();
  }

  const now = new Date();
  const department: DepartmentDocument = {
    name: input.name.trim(),
    slug,
    description: input.description.trim(),
    icon: input.icon.trim(),
    isActive: input.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const result = await departmentCollection.insertOne(department);
    return { ...department, _id: result.insertedId };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw duplicateSlugError();
    }
    throw error;
  }
}

export async function updateDepartment(
  id: ObjectId,
  input: DepartmentUpdate,
): Promise<DepartmentDocument | null> {
  const changes: Partial<DepartmentDocument> = {};
  if (input.name !== undefined) changes.name = input.name.trim();
  if (input.description !== undefined)
    changes.description = input.description.trim();
  if (input.icon !== undefined) changes.icon = input.icon.trim();
  if (input.isActive !== undefined) changes.isActive = input.isActive;

  if (Object.keys(changes).length === 0) {
    throw new AppError(
      422,
      "VALIDATION_FAILED",
      "Provide at least one department field to update",
    );
  }

  changes.updatedAt = new Date();

  return departmentCollection.findOneAndUpdate(
    { _id: id },
    { $set: changes },
    { returnDocument: "after" },
  );
}
