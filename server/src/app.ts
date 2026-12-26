import cors from "cors";
import express from "express";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error.js";
import { auth } from "./modules/auth/auth.model.js";
import { analyticsRoutes } from "./modules/analytics/analytics.routes.js";
import { appointmentRoutes } from "./modules/appointment/appointment.routes.js";
import { operatorAppointmentRoutes } from "./modules/appointment/appointment.operator.routes.js";
import { adminRoutes } from "./modules/admin/admin.routes.js";
import { aiRoutes } from "./modules/ai/ai.routes.js";
import { contactRoutes } from "./modules/contact/contact.routes.js";
import {
  departmentRoutes,
  publicDepartmentRoutes,
} from "./modules/department/department.routes.js";
import { doctorRoutes } from "./modules/doctor/doctor.routes.js";
import { paymentRoutes } from "./modules/payments/payment.routes.js";
import { paymentCallbackRoutes } from "./modules/payments/payment.callback.routes.js";
import { profileRoutes } from "./modules/profile/profile.routes.js";
import { uploadRoutes } from "./modules/profile/upload.routes.js";
import { slotRoutes } from "./modules/slot/slot.routes.js";

export const app = express();

app.use(cors({ origin: env.clientOrigin, credentials: true }));

// Auth handler reads the raw request body, so it must run before express.json().
app.all("/api/auth/*", toNodeHandler(auth));

app.use(express.json());

app.get("/", (_request, response) => {
  response.status(200).json({ data: { status: "ok", service: "nirog-api" } });
});

app.get("/api/health", (_request, response) => {
  response.status(200).json({ data: { status: "ok" } });
});

// Operator routes must be mounted before the patient router's `/:id` GET.
app.use("/api/ai", aiRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/appointments", operatorAppointmentRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/departments", publicDepartmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/payments", paymentCallbackRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api", contactRoutes);
app.use("/api/admin/departments", departmentRoutes);
app.use("/api/admin", adminRoutes);

app.use((_request, response) => {
  response.status(404).json({
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
});

app.use(errorHandler);
