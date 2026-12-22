import { Router } from "express";
import { attachSession } from "../../middlewares/session.js";
import { requireRole } from "../../middlewares/require-role.js";
import { getAdminStats, getOperatorStats } from "./analytics.controller.js";

export const analyticsRoutes = Router();

analyticsRoutes.get(
  "/operator",
  attachSession,
  requireRole("operator"),
  getOperatorStats,
);
analyticsRoutes.get("/admin", attachSession, requireRole("admin"), getAdminStats);
