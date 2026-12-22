const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface MonthlyDoctorStats {
  doctorId: string;
  month: string;
  totalRevenue: number;
  appointmentCount: number;
  averageRating: number | null;
}

export interface OperatorAnalytics {
  data: MonthlyDoctorStats[];
  meta: {
    totalRevenue: number;
    totalAppointments: number;
    averageRating: number | null;
  };
}

export interface AdminAnalytics {
  totalUsers: number;
  totalRevenue: number;
  activeAppointments: number;
  topSpecialties: Array<{ department: string; appointmentCount: number }>;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${baseURL}${path}`, { credentials: "include" });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? "Unable to load analytics");
  }
  return (await response.json()) as T;
}

export function getOperatorAnalytics(): Promise<OperatorAnalytics> {
  return get<OperatorAnalytics>("/api/analytics/operator");
}

export async function getAdminAnalytics(): Promise<AdminAnalytics> {
  const body = await get<{ data: AdminAnalytics }>("/api/analytics/admin");
  return body.data;
}
