import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { AppError } from "../../middlewares/error.js";
import {
  setUserImage,
  updateUserProfile,
  uploadAvatarToImgBB,
  type ProfileUpdate,
} from "./profile.service.js";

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

export const updateProfile = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const user = response.locals.user as { id?: string } | undefined;
    if (!user?.id || !ObjectId.isValid(user.id)) {
      throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
    }

    const input: ProfileUpdate = {
      name: request.body.name,
      bio: request.body.bio,
      phone: request.body.phone,
    };

    const profile = await updateUserProfile(new ObjectId(user.id), input);
    response.status(200).json({ data: profile });
  },
);

export const uploadAvatar = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const user = response.locals.user as { id?: string } | undefined;
    if (!user?.id || !ObjectId.isValid(user.id)) {
      throw new AppError(401, "AUTH_REQUIRED", "Invalid session");
    }

    const image = request.body;
    if (!Buffer.isBuffer(image) || image.length === 0) {
      throw new AppError(
        422,
        "VALIDATION_FAILED",
        "Provide an image to upload",
      );
    }

    const imageUrl = await uploadAvatarToImgBB(image);
    const profile = await setUserImage(new ObjectId(user.id), imageUrl);
    response.status(200).json({ data: profile });
  },
);

export const uploadPublicAvatar = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const image = request.body;
    if (!Buffer.isBuffer(image) || image.length === 0) {
      throw new AppError(
        422,
        "VALIDATION_FAILED",
        "Provide an image to upload",
      );
    }

    const imageUrl = await uploadAvatarToImgBB(image);
    response.status(200).json({ data: { url: imageUrl } });
  },
);
