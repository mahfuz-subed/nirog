const baseURL =
  typeof window === "undefined" ? (process.env.NEXT_PUBLIC_API_URL ?? "") : "";

export interface PublicDepartment {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
}

export async function listPublicDepartments(): Promise<PublicDepartment[]> {
  const response = await fetch(`${baseURL}/api/departments`);
  if (!response.ok) {
    throw new Error("Unable to load departments");
  }
  const body = (await response.json()) as { data: PublicDepartment[] };
  return body.data;
}
