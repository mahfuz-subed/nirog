import type { NextFunction, Request, Response } from "express";
import { AppError } from "./error.js";

type Role = "patient" | "operator" | "admin";

export function requireRole(...allowedRoles: Role[]) {
  return (_request: Request, response: Response, next: NextFunction): void => {
    const session = response.locals.session;
    const user = response.locals.user as { role?: unknown } | null | undefined;

    if (!session || !user) {
      next(new AppError(401, "AUTH_REQUIRED", "Please log in to continue"));
      return;
    }

    const role = user.role;
    if (
      typeof role !== "string" ||
      !allowedRoles.some((allowed) => allowed === role)
    ) {
      next(
        new AppError(403, "ROLE_FORBIDDEN", "You don't have access to this action"),
      );
      return;
    }

    next();
  };
}
