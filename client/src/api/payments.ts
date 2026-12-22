const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface PaymentTransaction {
  _id: string;
  appointmentId: string;
  bookingReference: string;
  patientId: string;
  gateway: "stripe";
  transactionId: string;
  amount: number;
  paymentStatus: "Paid" | "Unpaid" | "Failed" | "Cancelled";
  paidAt?: string;
  createdAt: string;
}

export async function listHistory(): Promise<PaymentTransaction[]> {
  const response = await fetch(`${baseURL}/api/payments/history`, {
    credentials: "include",
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to load payment history");
  }
  const body = (await response.json()) as { data: PaymentTransaction[] };
  return body.data;
}
