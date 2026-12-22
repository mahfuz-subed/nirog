import { ObjectId } from "mongodb";
import Stripe from "stripe";
import { env } from "../../config/env.js";
import { AppError } from "../../middlewares/error.js";
import { appointmentCollection } from "../appointment/appointment.model.js";
import {
  transactionCollection,
  type TransactionDocument,
} from "./transaction.model.js";

export async function listMyTransactions(
  patientId: ObjectId,
): Promise<TransactionDocument[]> {
  return transactionCollection
    .find({ patientId })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function createCheckoutSession(
  patientId: ObjectId,
  appointmentId: ObjectId,
): Promise<string> {
  if (!env.stripeSecretKey) {
    throw new AppError(
      500,
      "PAYMENT_NOT_CONFIGURED",
      "Payment is not configured on the server",
    );
  }

  const appointment = await appointmentCollection.findOne({
    _id: appointmentId,
    patientId,
  });
  if (!appointment) {
    throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
  }
  if (appointment.status !== "Pending" || appointment.paymentStatus !== "Unpaid") {
    throw new AppError(
      409,
      "PAYMENT_NOT_ALLOWED",
      "This appointment is not awaiting payment",
    );
  }

  const stripe = new Stripe(env.stripeSecretKey);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "bdt",
          product_data: {
            name: `Consultation with ${appointment.doctorName}`,
          },
          unit_amount: Math.round(appointment.fee * 100),
        },
        quantity: 1,
      },
    ],
    success_url: `${env.serverOrigin}/api/payments/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.serverOrigin}/api/payments/cancel`,
    metadata: {
      appointmentId: appointment._id?.toString() ?? "",
      bookingReference: appointment.bookingReference,
    },
  });

  if (!session.url) {
    throw new AppError(500, "PAYMENT_ERROR", "Could not start payment");
  }
  return session.url;
}
