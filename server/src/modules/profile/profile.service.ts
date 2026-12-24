import type { ObjectId } from "mongodb";
import { env } from "../../config/env.js";
import { AppError } from "../../middlewares/error.js";
import { connectToDatabase } from "../../db/mongo.js";

interface UserProfileRecord {
  _id: ObjectId;
  name?: string;
  email: string;
  image?: string;
  phone?: string;
  bio?: string;
  role?: string;
}

export interface ProfileUpdate {
  name?: string;
  bio?: string;
  phone?: string;
}

export interface UserProfileView {
  _id: ObjectId;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  role: string;
}

const database = await connectToDatabase();
const userCollection = database.collection<UserProfileRecord>("user");

function toProfileView(doc: UserProfileRecord): UserProfileView {
  return {
    _id: doc._id,
    name: doc.name ?? "",
    email: doc.email,
    image: doc.image ?? "",
    phone: doc.phone ?? "",
    bio: doc.bio ?? "",
    role: doc.role ?? "patient",
  };
}

export async function updateUserProfile(
  userId: ObjectId,
  input: ProfileUpdate,
): Promise<UserProfileView> {
  const changes: ProfileUpdate = {};
  if (input.name !== undefined) changes.name = input.name.trim();
  if (input.bio !== undefined) changes.bio = input.bio.trim();
  if (input.phone !== undefined) changes.phone = input.phone.trim();

  const updated = await userCollection.findOneAndUpdate(
    { _id: userId },
    { $set: changes },
    { returnDocument: "after" },
  );
  if (!updated) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }
  return toProfileView(updated);
}

export async function setUserImage(
  userId: ObjectId,
  imageUrl: string,
): Promise<UserProfileView> {
  const updated = await userCollection.findOneAndUpdate(
    { _id: userId },
    { $set: { image: imageUrl } },
    { returnDocument: "after" },
  );
  if (!updated) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }
  return toProfileView(updated);
}

export async function uploadAvatarToImgBB(image: Buffer): Promise<string> {
  if (!env.imgbbApiKey) {
    throw new AppError(
      500,
      "PROFILE_IMAGE_NOT_CONFIGURED",
      "Avatar upload is not configured on the server",
    );
  }

  const form = new FormData();
  form.append("key", env.imgbbApiKey);
  form.append("image", image.toString("base64"));

  let url: string | undefined;
  try {
    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: form,
    });
    if (response.ok) {
      const body = (await response.json()) as {
        data?: { url?: unknown };
      };
      if (typeof body.data?.url === "string") {
        url = body.data.url;
      }
    }
  } catch {
    url = undefined;
  }

  if (!url) {
    throw new AppError(
      500,
      "IMAGE_UPLOAD_FAILED",
      "Could not upload profile image",
    );
  }
  return url;
}
