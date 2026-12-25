const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface DoctorSummary {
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

export interface DoctorDetail extends DoctorSummary {
  bio?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function getDoctor(id: string): Promise<DoctorDetail> {
  const response = await fetch(
    `${baseURL}/api/doctors/${encodeURIComponent(id)}`,
  );
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to load specialist");
  }
  const body = (await response.json()) as { data: DoctorDetail };
  return body.data;
}

export interface DoctorSearchResult {
  data: DoctorSummary[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface DoctorQuery {
  department?: string;
  specialty?: string;
  location?: string;
  q?: string;
  minFee?: number;
  maxFee?: number;
  sort?: "fee_asc" | "fee_desc" | "rating_desc" | "name_asc";
  page?: number;
  pageSize?: number;
}

export async function searchDoctors(
  query: DoctorQuery = {},
): Promise<DoctorSearchResult> {
  const params = new URLSearchParams();

  if (query.department) params.set("department", query.department);
  if (query.specialty) params.set("specialty", query.specialty);
  if (query.location) params.set("location", query.location);
  if (query.q) params.set("q", query.q);
  if (query.minFee !== undefined) params.set("minFee", String(query.minFee));
  if (query.maxFee !== undefined) params.set("maxFee", String(query.maxFee));
  if (query.sort) params.set("sort", query.sort);
  if (query.page !== undefined) params.set("page", String(query.page));
  if (query.pageSize !== undefined)
    params.set("pageSize", String(query.pageSize));

  const search = params.toString();
  const response = await fetch(
    `${baseURL}/api/doctors${search ? `?${search}` : ""}`,
  );

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to load specialists");
  }

  return (await response.json()) as DoctorSearchResult;
}
