"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/api/session";

export type AllowedRole = "patient" | "operator" | "admin";

const dashboardByRole: Record<AllowedRole, string> = {
  patient: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function safeCallbackUrl(value: string | null): string | null {
  if (!value || !value.startsWith("/")) return null;
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  if (
    value === "/login" ||
    value.startsWith("/login?") ||
    value === "/register" ||
    value.startsWith("/register?")
  ) {
    return null;
  }
  return value;
}

export function useAuthGuard(allowedRoles: readonly AllowedRole[]): {
  isAllowed: boolean;
  isPending: boolean;
} {
  const router = useRouter();
  const { user, role, isPending, error } = useSession();
  const allowedKey = allowedRoles.join(",");
  const isAllowedRole = role !== null && allowedKey.split(",").includes(role);
  const isAllowed = Boolean(user) && !error && isAllowedRole;

  useEffect(() => {
    if (isPending) return;

    if (!user || error) {
      const current = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?callbackUrl=${encodeURIComponent(current)}`);
      return;
    }

    if (!role || !isAllowedRole) {
      const ownDashboard =
        role === "patient" || role === "operator" || role === "admin"
          ? dashboardByRole[role]
          : "/login";
      router.replace(ownDashboard);
    }
  }, [isPending, user, error, role, isAllowedRole, router]);

  return { isAllowed, isPending };
}
