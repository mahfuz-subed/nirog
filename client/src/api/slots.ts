const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface Slot {
  _id: string;
  doctorId: string;
  doctorName: string;
  clinicAffiliation: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  createdAt: string;
  updatedAt: string;
}

export interface SlotInput {
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
}

async function readError(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;
  return body?.error?.message ?? "Unable to complete the request";
}

export async function listSlots(date?: string): Promise<Slot[]> {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  const response = await fetch(`${baseURL}/api/slots${query}`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Slot[] };
  return body.data;
}

export async function listPublicSlots(
  doctorId: string,
  date?: string,
): Promise<Slot[]> {
  const params = new URLSearchParams({ doctorId });
  if (date) params.set("date", date);
  const response = await fetch(`${baseURL}/api/slots/public?${params.toString()}`);
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Slot[] };
  return body.data;
}

export async function createSlot(input: SlotInput): Promise<Slot> {
  const response = await fetch(`${baseURL}/api/slots`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Slot };
  return body.data;
}

export async function updateSlot(id: string, input: SlotInput): Promise<Slot> {
  const response = await fetch(`${baseURL}/api/slots/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await readError(response));
  const body = (await response.json()) as { data: Slot };
  return body.data;
}

export async function deleteSlot(id: string): Promise<void> {
  const response = await fetch(`${baseURL}/api/slots/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!response.ok) throw new Error(await readError(response));
}
