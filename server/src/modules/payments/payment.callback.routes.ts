import { Router } from "express";
import {
  paymentCancel,
  paymentFail,
  paymentSuccess,
} from "./payment.callback.controller.js";

export const paymentCallbackRoutes = Router();

paymentCallbackRoutes.get("/success", paymentSuccess);
paymentCallbackRoutes.get("/fail", paymentFail);
paymentCallbackRoutes.get("/cancel", paymentCancel);
