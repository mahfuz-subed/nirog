import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  createDepartment,
  listActiveDepartments,
  listDepartments,
  updateDepartment,
  type DepartmentInput,
  type DepartmentUpdate,
} from "./department.service.js";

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

export const listDepartmentsHandler = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const departments = await listDepartments();
    response.status(200).json({
      data: departments,
      meta: { count: departments.length },
    });
  },
);

export const listActiveDepartmentsHandler = asyncHandler(
  async (_request: Request, response: Response): Promise<void> => {
    const departments = await listActiveDepartments();
    response.status(200).json({
      data: departments,
      meta: { count: departments.length },
    });
  },
);

export const createDepartmentHandler = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const input: DepartmentInput = {
      name: request.body.name,
      slug: request.body.slug,
      description: request.body.description,
      icon: request.body.icon,
      isActive: request.body.isActive,
    };

    const department = await createDepartment(input);
    response.status(201).json({ data: department });
  },
);

export const updateDepartmentHandler = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const id = request.params.id;
    if (!ObjectId.isValid(id)) {
      throw new AppError(422, "VALIDATION_FAILED", "Invalid department id");
    }

    const input: DepartmentUpdate = {
      name: request.body.name,
      description: request.body.description,
      icon: request.body.icon,
      isActive: request.body.isActive,
    };

    const department = await updateDepartment(new ObjectId(id), input);
    if (!department) {
      throw new AppError(404, "DEPARTMENT_NOT_FOUND", "Department not found");
    }
    response.status(200).json({ data: department });
  },
);
