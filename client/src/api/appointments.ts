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
  doctorId: string;
  doctorName: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  status: AppointmentStatus;
  paymentStatus: "Unpaid" | "Paid";
  symptoms?: string;
  medicalHistory?: string;
  attendance?: boolean;
  prescription?: string;
  consultationNoteUrl?: string;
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

export async function listQueue(date?: string): Promise<Appointment[]> {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  const response = await fetch(`${baseURL}/api/appointments/queue${query}`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Appointment[] };
  return body.data;
}

export async function updateAppointmentStatus(
  id: string,
  status: "In-Progress" | "Completed",
): Promise<Appointment> {
  const response = await fetch(`${baseURL}/api/appointments/${id}/status`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Appointment };
  return body.data;
}

export async function setAttendance(
  id: string,
  attended: boolean,
): Promise<Appointment> {
  const response = await fetch(`${baseURL}/api/appointments/${id}/attendance`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ attended }),
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Appointment };
  return body.data;
}

export async function issuePrescription(
  id: string,
  prescription: string,
  consultationNoteUrl?: string,
): Promise<Appointment> {
  const response = await fetch(`${baseURL}/api/appointments/${id}/prescription`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prescription, consultationNoteUrl }),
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
