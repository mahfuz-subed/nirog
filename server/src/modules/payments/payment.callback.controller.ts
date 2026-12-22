import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import Stripe from "stripe";
import { env } from "../../config/env.js";
import { appointmentCollection } from "../appointment/appointment.model.js";
import {
  transactionCollection,
  type TransactionStatus,
} from "./transaction.model.js";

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

function stripeClient(): Stripe {
  if (!env.stripeSecretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  return new Stripe(env.stripeSecretKey);
}

async function retrieveSession(sessionId: unknown) {
  if (typeof sessionId !== "string" || !sessionId) return null;
  try {
    return await stripeClient().checkout.sessions.retrieve(sessionId);
  } catch {
    return null;
  }
}

async function record(
  session: Stripe.Checkout.Session,
  status: TransactionStatus,
): Promise<void> {
  const appointmentId = session.metadata?.appointmentId;
  const bookingReference = session.metadata?.bookingReference;
  if (!appointmentId || !ObjectId.isValid(appointmentId) || !bookingReference) {
    return;
  }

  const appointment = await appointmentCollection.findOne({
    _id: new ObjectId(appointmentId),
  });
  if (!appointment) return;

  await transactionCollection.updateOne(
    { gateway: "stripe", transactionId: session.id },
    {
      $setOnInsert: {
        appointmentId: new ObjectId(appointmentId),
        bookingReference,
        patientId: appointment.patientId,
        gateway: "stripe",
        transactionId: session.id,
        amount: (session.amount_total ?? 0) / 100,
        createdAt: new Date(),
      },
      $set: {
        paymentStatus: status,
        ...(status === "Paid" ? { paidAt: new Date() } : {}),
      },
    },
    { upsert: true },
  );

  if (status === "Paid") {
    await appointmentCollection.updateOne(
      { _id: new ObjectId(appointmentId) },
      { $set: { status: "Confirmed", paymentStatus: "Paid", updatedAt: new Date() } },
    );
  }
}

export const paymentSuccess = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const session = await retrieveSession(request.query.session_id);
    if (session?.payment_status === "paid") {
      await record(session, "Paid");
    }
    response.redirect(
      302,
      `${env.clientOrigin}/payment/success?session_id=${encodeURIComponent(String(request.query.session_id ?? ""))}`,
    );
  },
);

export const paymentFail = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const session = await retrieveSession(request.query.session_id);
    if (session) {
      await record(session, "Failed");
    }
    response.redirect(302, `${env.clientOrigin}/payment/fail`);
  },
);

export const paymentCancel = asyncHandler(
  async (request: Request, response: Response): Promise<void> => {
    const session = await retrieveSession(request.query.session_id);
    if (session) {
      await record(session, "Cancelled");
    }
    response.redirect(302, `${env.clientOrigin}/payment/cancel`);
  },
);
