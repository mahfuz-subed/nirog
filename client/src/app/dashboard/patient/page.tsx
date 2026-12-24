"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listAppointments, type Appointment } from "@/api/appointments";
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
    href: "/doctors",
    title: "Find a specialist",
    description: "Search verified doctors by department, fee, and location.",
  },
  {
    href: "/dashboard/patient/appointments",
    title: "My appointments",
    description: "Review bookings, cancel pending visits, and resume payment.",
  },
  {
    href: "/dashboard/patient/payments",
    title: "Payment history",
    description: "View sandbox transactions and printable receipts.",
  },
  {
    href: "/ai-assistant",
    title: "AI Health Assistant",
    description: "Get initial triage guidance and department suggestions.",
  },
];

export default function PatientDashboardPage() {
  const { user } = useSession();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const data = await listAppointments();
        if (active) {
          setAppointments(data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load appointments",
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

  const upcoming = appointments
    .filter(
      (item) =>
        (item.status === "Pending" ||
          item.status === "Confirmed" ||
          item.status === "In-Progress") &&
        item.date >= localToday(),
    )
    .sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
    );
  const next = upcoming[0];
  const awaitingPayment = appointments.filter(
    (item) => item.status === "Pending" && item.paymentStatus === "Unpaid",
  ).length;
  const completed = appointments.filter(
    (item) => item.status === "Completed",
  ).length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Patient dashboard
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        {user?.name ? `Welcome, ${user.name}. ` : ""}
        Your next consultation and quick actions in one place.
      </p>

      <Card className="mt-6 border-nirog-mint">
        <CardHeader>
          <CardTitle className="text-body font-semibold text-nirog-ink">
            Next appointment
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <p className="text-small text-nirog-ink/70">Loading…</p>
          )}
          {error && (
            <p className="text-small text-status-cancelled" role="alert">
              {error}
            </p>
          )}
          {!isLoading && !error && !next && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-small text-nirog-ink/70">
                No upcoming appointments.
              </p>
              <Link
                href="/doctors"
                className="text-small font-medium text-nirog-primary underline underline-offset-4"
              >
                Book a specialist
              </Link>
            </div>
          )}
          {!isLoading && !error && next && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-nirog-ink">{next.doctorName}</p>
                <p className="text-small text-nirog-ink/70">
                  {next.date} · {next.startTime}–{next.endTime} · {next.mode} ·
                  ৳{next.fee}
                </p>
                <p className="text-small text-nirog-ink/70">
                  {next.bookingReference}
                </p>
              </div>
              <Badge variant="secondary" className={statusClass[next.status]}>
                {next.status}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total appointments", value: appointments.length },
          { label: "Awaiting payment", value: awaitingPayment },
          { label: "Completed", value: completed },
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

      <section className="mt-10">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Quick actions
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
