"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminAnalytics, type AdminAnalytics } from "@/api/analytics";
import { listPendingDoctors } from "@/api/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const quickActions = [
  { href: "/dashboard/admin/doctors", title: "Doctor verification" },
  { href: "/dashboard/admin/users", title: "Users and roles" },
  { href: "/dashboard/admin/departments", title: "Departments" },
  { href: "/dashboard/admin/bookings", title: "All bookings" },
  { href: "/dashboard/admin/transactions", title: "Transaction audit" },
  { href: "/dashboard/admin/analytics", title: "Platform analytics" },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminAnalytics | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const [analytics, pending] = await Promise.all([
          getAdminAnalytics(),
          listPendingDoctors(),
        ]);
        if (active) {
          setStats(analytics);
          setPendingCount(pending.length);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load dashboard",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void initial();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Admin dashboard
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Platform-wide metrics and management shortcuts.
      </p>

      {isLoading && (
        <p className="mt-6 text-small text-nirog-ink/70">Loading…</p>
      )}
      {error && (
        <p className="mt-6 text-small text-status-cancelled" role="alert">
          {error}
        </p>
      )}

      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total users", value: String(stats.totalUsers) },
            { label: "Platform revenue", value: `৳${stats.totalRevenue}` },
            {
              label: "Active appointments",
              value: String(stats.activeAppointments),
            },
            { label: "Pending verifications", value: String(pendingCount) },
          ].map((item) => (
            <Card key={item.label} className="border-nirog-mint">
              <CardHeader>
                <CardTitle className="text-small text-nirog-ink/70">
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-display text-section font-bold text-nirog-primary">
                  {item.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <section className="mt-10">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Manage Nirog
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => (
            <Card key={action.href} className="border-nirog-mint">
              <CardContent className="flex min-h-24 flex-col justify-between gap-2 p-4">
                <p className="font-medium text-nirog-ink">{action.title}</p>
                <Link
                  href={action.href}
                  className="text-small font-medium text-nirog-primary underline underline-offset-4"
                >
                  Open
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
