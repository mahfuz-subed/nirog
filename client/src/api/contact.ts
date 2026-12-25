const baseURL =
  typeof window === "undefined" ? (process.env.NEXT_PUBLIC_API_URL ?? "") : "";

export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function submitContact(input: ContactInput): Promise<void> {
  const response = await fetch(`${baseURL}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to send your message");
  }
}
