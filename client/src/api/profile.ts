const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  role: string;
}

export interface ProfileUpdateInput {
  name?: string;
  bio?: string;
  phone?: string;
}

export async function updateProfile(
  input: ProfileUpdateInput,
): Promise<UserProfile> {
  const response = await fetch(`${baseURL}/api/profile`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to update profile");
  }

  const body = (await response.json()) as { data: UserProfile };
  return body.data;
}

export async function uploadPublicAvatar(file: File): Promise<{ url: string }> {
  const response = await fetch(`${baseURL}/api/uploads/avatar`, {
    method: "POST",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to upload profile photo");
  }

  const body = (await response.json()) as { data: { url: string } };
  return body.data;
}

export async function uploadAvatar(file: File): Promise<UserProfile> {
  const response = await fetch(`${baseURL}/api/profile/avatar`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to upload profile photo");
  }

  const body = (await response.json()) as { data: UserProfile };
  return body.data;
}
