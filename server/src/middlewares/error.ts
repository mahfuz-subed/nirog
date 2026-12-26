import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
    readonly cause?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export function errorHandler(
  error: unknown,
  request: Request,
  response: Response,
  _next: NextFunction,
): void {
  void _next;

  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      console.error(
        `[${new Date().toISOString()}] ${request.method} ${request.originalUrl} ${error.statusCode} ${error.code}`,
        { cause: error.cause },
      );
    }
    response.status(error.statusCode).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  if (isDuplicateKeyError(error)) {
    response.status(409).json({
      error: {
        code: "SLOT_CONFLICT",
        message: "This slot is already booked",
      },
    });
    return;
  }

  // Developer-only detail: the client receives the generic message below.
  // Only the error name and stack are logged — never the full error object,
  // which may carry connection strings, keys, or request data.
  const errorName = error instanceof Error ? error.name : "UnknownError";
  const stack = error instanceof Error ? error.stack : undefined;
  console.error(
    `[${new Date().toISOString()}] ${request.method} ${request.originalUrl} 500 INTERNAL_ERROR`,
    { name: errorName, stack },
  );

  response.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    },
  });
}
