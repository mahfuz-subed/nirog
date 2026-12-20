import type { NextFunction, Request, Response } from "express";
import { createContact } from "./contact.service.js";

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

export const submitContact = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const ticket = await createContact({
      name: request.body.name,
      email: request.body.email,
      subject: request.body.subject,
      message: request.body.message,
    });
    response.status(201).json({ data: ticket });
  },
);
