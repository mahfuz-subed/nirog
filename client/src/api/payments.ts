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

export async function initPayment(appointmentId: string): Promise<string> {
  const response = await fetch(`${baseURL}/api/payments/init`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appointmentId }),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to start payment");
  }
  const body = (await response.json()) as { data: { url: string } };
  return body.data.url;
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
