import { Router } from "express";
import { uploadPublicAvatar } from "./profile.controller.js";
import { acceptImage } from "./profile.routes.js";

export const uploadRoutes = Router();

uploadRoutes.post("/avatar", acceptImage, uploadPublicAvatar);
