"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listQueue, type Appointment } from "@/api/appointments";
import { getOperatorAnalytics, type OperatorAnalytics } from "@/api/analytics";
import { useSession } from "@/api/session";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statusClass: Record<Appointment["status"], string> = {
  Pending: "text-status-pending",
  Confirmed: "text-status-confirmed",
  "In-Progress": "text-status-progress",
  Completed: "text-status-completed",
  Cancelled: "text-status-cancelled",
};

function localToday(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const quickActions = [
  {
    href: "/dashboard/operator/slots",
    title: "Manage slots",
    description: "Create, edit, and remove consultation times.",
  },
  {
    href: "/dashboard/operator/patients",
    title: "Patient queue",
    description: "Track attendance, status, prescriptions, and notes.",
  },
  {
    href: "/dashboard/operator/analytics",
    title: "Analytics",
    description: "Monthly revenue, volume, and average patient rating.",
  },
];

export default function OperatorDashboardPage() {
  const { user } = useSession();
  const [queue, setQueue] = useState<Appointment[]>([]);
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const [appointments, stats] = await Promise.all([
          listQueue(),
          getOperatorAnalytics(),
        ]);
        if (active) {
          setQueue(appointments);
          setAnalytics(stats);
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

  const today = localToday();
  const todayQueue = queue
    .filter((item) => item.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const meta = analytics?.meta;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Operator dashboard
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        {user?.name ? `Welcome, ${user.name}. ` : ""}
        Today&apos;s patients and your earnings snapshot.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total earnings", value: `৳${meta?.totalRevenue ?? 0}` },
          {
            label: "Consultations",
            value: String(meta?.totalAppointments ?? 0),
          },
          {
            label: "Average rating",
            value:
              meta?.averageRating === null || meta?.averageRating === undefined
                ? "New"
                : String(meta.averageRating),
          },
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

      <section className="mt-8" aria-live="polite">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Today&apos;s queue
        </h2>
        {isLoading && (
          <p className="mt-4 text-small text-nirog-ink/70">Loading…</p>
        )}
        {error && (
          <p className="mt-4 text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && todayQueue.length === 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-small text-nirog-ink/70">
              No appointments scheduled for today ({today}).
            </p>
            <Link
              href="/dashboard/operator/slots"
              className="text-small font-medium text-nirog-primary underline underline-offset-4"
            >
              Manage slots
            </Link>
          </div>
        )}
        <div className="mt-4 flex flex-col gap-3">
          {todayQueue.map((item) => (
            <Card key={item._id} className="border-nirog-mint">
              <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <p className="font-medium text-nirog-ink">
                    {item.startTime}–{item.endTime} · {item.bookingReference}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    {item.mode} · ৳{item.fee}
                  </p>
                </div>
                <Badge variant="secondary" className={statusClass[item.status]}>
                  {item.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Quick actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {quickActions.map((action) => (
            <Card key={action.href} className="border-nirog-mint">
              <CardContent className="flex min-h-28 flex-col justify-between gap-2 p-4">
                <div>
                  <p className="font-medium text-nirog-ink">{action.title}</p>
                  <p className="text-small text-nirog-ink/70">
                    {action.description}
                  </p>
                </div>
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
