import type { NextFunction, Request, Response } from "express";
import { generateAiGuidance } from "./ai.service.js";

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

export const chat = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const result = await generateAiGuidance(request.body.message);
    response.status(200).json({ data: result });
  },
);
