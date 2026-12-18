import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../modules/auth/auth.model.js";

export async function attachSession(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    response.locals.session = result?.session ?? null;
    response.locals.user = result?.user ?? null;
    next();
  } catch (error) {
    next(error);
  }
}
