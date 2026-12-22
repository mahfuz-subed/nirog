"use client";

import { useEffect, useState } from "react";
import {
  getOperatorAnalytics,
  type OperatorAnalytics,
} from "@/api/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OperatorAnalyticsPage() {
  const [stats, setStats] = useState<OperatorAnalytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await getOperatorAnalytics();
        if (active) setStats(data);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : "Unable to load analytics",
          );
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 text-status-cancelled">
        {error}
      </main>
    );
  }
  if (!stats) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 text-nirog-ink/70">
        Loading…
      </main>
    );
  }

  const maxRevenue = Math.max(1, ...stats.data.map((row) => row.totalRevenue));

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Earnings &amp; analytics
      </h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="text-small text-nirog-ink/70">
              Total revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-section font-bold text-nirog-primary">
              ৳{stats.meta.totalRevenue}
            </p>
          </CardContent>
        </Card>
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="text-small text-nirog-ink/70">
              Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-section font-bold text-nirog-primary">
              {stats.meta.totalAppointments}
            </p>
          </CardContent>
        </Card>
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="text-small text-nirog-ink/70">
              Average rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-section font-bold text-nirog-primary">
              {stats.meta.averageRating === null
                ? "No ratings"
                : `★ ${stats.meta.averageRating}`}
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Monthly revenue
        </h2>
        {stats.data.length === 0 ? (
          <p className="mt-4 text-small text-nirog-ink/70">
            No confirmed appointments yet.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {stats.data.map((row) => (
              <div key={row.month}>
                <div className="flex justify-between text-small text-nirog-ink/70">
                  <span>{row.month}</span>
                  <span>
                    ৳{row.totalRevenue} · {row.appointmentCount} appointments
                  </span>
                </div>
                <div className="mt-1 h-3 w-full rounded-full bg-nirog-mint/40">
                  <div
                    className="h-3 rounded-full bg-nirog-primary"
                    style={{ width: `${(row.totalRevenue / maxRevenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
