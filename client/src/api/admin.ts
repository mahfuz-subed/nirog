const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error("Missing NEXT_PUBLIC_API_URL");
}

export interface PendingDoctor {
  _id: string;
  userId: string;
  name: string;
  department: string;
  location: string;
  clinicAffiliation: string;
  qualification: string;
  registrationNumber: string;
  fee: number;
  bio?: string;
  profileImage?: string;
  licenseDocumentUrl?: string;
  isVerified: boolean;
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
}

async function readError(response: Response, fallback: string): Promise<Error> {
  const body = (await response.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;
  return new Error(body?.error?.message ?? fallback);
}

export async function listPendingDoctors(): Promise<PendingDoctor[]> {
  const response = await fetch(`${baseURL}/api/admin/doctors/pending`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw await readError(response, "Unable to load verification queue");
  }
  const body = (await response.json()) as {
    data: PendingDoctor[];
    meta: { count: number };
  };
  return body.data;
}

export async function reviewDoctor(
  id: string,
  isVerified: boolean,
): Promise<PendingDoctor> {
  const response = await fetch(
    `${baseURL}/api/admin/doctors/${encodeURIComponent(id)}/verify`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVerified }),
    },
  );
  if (!response.ok) {
    throw await readError(response, "Unable to review application");
  }
  const body = (await response.json()) as { data: PendingDoctor };
  return body.data;
}

export type UserRole = "patient" | "operator" | "admin";

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  isSuspended: boolean;
  createdAt: string | null;
}

export interface AdminUserListResult {
  data: AdminUser[];
  meta: {
    total: number;
    counts: { patient: number; operator: number; admin: number };
  };
}

export async function listAdminUsers(): Promise<AdminUserListResult> {
  const response = await fetch(`${baseURL}/api/admin/users`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw await readError(response, "Unable to load users");
  }
  return (await response.json()) as AdminUserListResult;
}

export async function setUserRole(
  id: string,
  role: UserRole,
): Promise<AdminUser> {
  const response = await fetch(
    `${baseURL}/api/admin/users/${encodeURIComponent(id)}/role`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    },
  );
  if (!response.ok) {
    throw await readError(response, "Unable to change role");
  }
  const body = (await response.json()) as { data: AdminUser };
  return body.data;
}

export async function setUserSuspended(
  id: string,
  isSuspended: boolean,
): Promise<AdminUser> {
  const response = await fetch(
    `${baseURL}/api/admin/users/${encodeURIComponent(id)}/suspend`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isSuspended }),
    },
  );
  if (!response.ok) {
    throw await readError(response, "Unable to update suspension");
  }
  const body = (await response.json()) as { data: AdminUser };
  return body.data;
}

export interface Department {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentInput {
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive?: boolean;
}

export type DepartmentUpdate = Partial<
  Pick<Department, "name" | "description" | "icon" | "isActive">
>;

export async function listDepartments(): Promise<Department[]> {
  const response = await fetch(`${baseURL}/api/admin/departments`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw await readError(response, "Unable to load departments");
  }
  const body = (await response.json()) as {
    data: Department[];
    meta: { count: number };
  };
  return body.data;
}

export async function createDepartment(
  input: DepartmentInput,
): Promise<Department> {
  const response = await fetch(`${baseURL}/api/admin/departments`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw await readError(response, "Unable to create department");
  }
  const body = (await response.json()) as { data: Department };
  return body.data;
}

export async function updateDepartment(
  id: string,
  input: DepartmentUpdate,
): Promise<Department> {
  const response = await fetch(
    `${baseURL}/api/admin/departments/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
  if (!response.ok) {
    throw await readError(response, "Unable to update department");
  }
  const body = (await response.json()) as { data: Department };
  return body.data;
}

export interface AdminBooking {
  _id: string;
  bookingReference: string;
  patientId: string;
  patientName?: string;
  patientEmail?: string;
  doctorId: string;
  doctorName: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "In-Person" | "Online";
  status: "Pending" | "Confirmed" | "In-Progress" | "Completed" | "Cancelled";
  paymentStatus: "Unpaid" | "Paid";
  symptoms?: string;
  createdAt: string;
}

export interface ListResult<T> {
  data: T[];
  meta: { count: number };
}

export async function listAdminBookings(): Promise<ListResult<AdminBooking>> {
  const response = await fetch(`${baseURL}/api/admin/bookings`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw await readError(response, "Unable to load bookings");
  }
  return (await response.json()) as ListResult<AdminBooking>;
}

export interface AdminTransaction {
  _id: string;
  appointmentId: string;
  bookingReference: string;
  patientId: string;
  patientName?: string;
  patientEmail?: string;
  gateway: "stripe";
  transactionId: string;
  amount: number;
  paymentStatus: "Paid" | "Unpaid" | "Failed" | "Cancelled";
  paidAt?: string;
  createdAt: string;
}

export interface AdminTransactionListResult extends ListResult<AdminTransaction> {
  meta: { count: number; paidCount: number; paidTotal: number };
}

export async function listAdminTransactions(): Promise<AdminTransactionListResult> {
  const response = await fetch(`${baseURL}/api/admin/transactions`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw await readError(response, "Unable to load transactions");
  }
  return (await response.json()) as AdminTransactionListResult;
}
