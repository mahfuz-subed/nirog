const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled";

export interface Appointment {
  _id: string;
  bookingReference: string;
  doctorName: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  status: AppointmentStatus;
  paymentStatus: "Unpaid" | "Paid";
  symptoms?: string;
  createdAt: string;
}

export interface BookingInput {
  slotId: string;
  symptoms?: string;
  medicalHistory?: string;
}

async function readError(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;
  return body?.error?.message ?? "Unable to complete the request";
}

export async function listAppointments(): Promise<Appointment[]> {
  const response = await fetch(`${baseURL}/api/appointments`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Appointment[] };
  return body.data;
}

export async function createAppointment(
  input: BookingInput,
): Promise<Appointment> {
  const response = await fetch(`${baseURL}/api/appointments`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Appointment };
  return body.data;
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const response = await fetch(`${baseURL}/api/appointments/${id}/cancel`, {
    method: "PATCH",
    credentials: "include",
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Appointment };
  return body.data;
}
