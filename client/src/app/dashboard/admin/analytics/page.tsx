"use client";

import { useEffect, useState } from "react";
import { getAdminAnalytics, type AdminAnalytics } from "@/api/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await getAdminAnalytics();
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

  const maxCount = Math.max(1, ...stats.topSpecialties.map((s) => s.appointmentCount));

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Platform overview
      </h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="text-small text-nirog-ink/70">
              Total users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-section font-bold text-nirog-primary">
              {stats.totalUsers}
            </p>
          </CardContent>
        </Card>
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="text-small text-nirog-ink/70">
              Platform revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-section font-bold text-nirog-primary">
              ৳{stats.totalRevenue}
            </p>
          </CardContent>
        </Card>
        <Card className="border-nirog-mint">
          <CardHeader>
            <CardTitle className="text-small text-nirog-ink/70">
              Active appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-section font-bold text-nirog-primary">
              {stats.activeAppointments}
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Top specialties
        </h2>
        {stats.topSpecialties.length === 0 ? (
          <p className="mt-4 text-small text-nirog-ink/70">
            No appointment data yet.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {stats.topSpecialties.map((specialty) => (
              <div key={specialty.department}>
                <div className="flex justify-between text-small text-nirog-ink/70">
                  <span>{specialty.department}</span>
                  <span>{specialty.appointmentCount} appointments</span>
                </div>
                <div className="mt-1 h-3 w-full rounded-full bg-nirog-mint/40">
                  <div
                    className="h-3 rounded-full bg-nirog-primary"
                    style={{
                      width: `${(specialty.appointmentCount / maxCount) * 100}%`,
                    }}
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
