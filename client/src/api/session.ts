"use client";

import { authClient } from "@/api/auth";

export function useSession() {
  const { data, isPending, error } = authClient.useSession();

  return {
    session: data?.session ?? null,
    user: data?.user ?? null,
    role: data?.user?.role ?? null,
    isPending,
    error,
  };
}
