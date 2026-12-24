const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface AiSpecialist {
  _id: string;
  name: string;
  department: string;
  location: string;
  clinicAffiliation: string;
  fee: number;
  rating?: number;
  qualification: string;
  registrationNumber: string;
  profileImage?: string;
}

export interface AiChatResult {
  guidance: string;
  suggestedDepartment: string;
  specialists: AiSpecialist[];
  disclaimer: string;
}

export async function sendChatMessage(message: string): Promise<AiChatResult> {
  const response = await fetch(`${baseURL}/api/ai/chat`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to get AI guidance");
  }

  const body = (await response.json()) as { data: AiChatResult };
  return body.data;
}
