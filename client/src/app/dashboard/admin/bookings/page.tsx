"use client";

import { useEffect, useState } from "react";
import { listAdminBookings, type AdminBooking } from "@/api/admin";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const statusClass: Record<AdminBooking["status"], string> = {
  Pending: "text-status-pending",
  Confirmed: "text-status-confirmed",
  "In-Progress": "text-status-progress",
  Completed: "text-status-completed",
  Cancelled: "text-status-cancelled",
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const result = await listAdminBookings();
        if (active) {
          setBookings(result.data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load bookings",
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
        All bookings
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Platform-wide appointment oversight, newest first.
      </p>

      <section className="mt-6" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading bookings…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && bookings.length === 0 && (
          <p className="text-small text-nirog-ink/70">No bookings yet.</p>
        )}
        <div className="mt-4 flex flex-col gap-3">
          {bookings.map((booking) => (
            <Card key={booking._id} className="border-nirog-mint">
              <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-nirog-ink">
                    {booking.bookingReference} ·{" "}
                    {booking.patientName || "Patient"}{" "}
                    {booking.patientEmail && `(${booking.patientEmail})`}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    {booking.doctorName} · {booking.date} · {booking.startTime}–
                    {booking.endTime} · {booking.mode} · ৳{booking.fee}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="secondary"
                    className={statusClass[booking.status]}
                  >
                    {booking.status}
                  </Badge>
                  <Badge variant="outline">{booking.paymentStatus}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
