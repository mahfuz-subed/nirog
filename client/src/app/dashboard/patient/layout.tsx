"use client";

import type { ReactNode } from "react";
import { useAuthGuard } from "@/hooks/use-auth-guard";

export default function PatientLayout({ children }: { children: ReactNode }) {
  const { isAllowed, isPending } = useAuthGuard(["patient"]);

  if (isPending) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 text-small text-nirog-ink/70">
        Loading…
      </main>
    );
  }

  if (!isAllowed) return null;

  return <>{children}</>;
}
