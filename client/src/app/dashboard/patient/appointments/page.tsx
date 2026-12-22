"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  cancelAppointment,
  listAppointments,
  type Appointment,
  type AppointmentStatus,
} from "@/api/appointments";
import { initPayment } from "@/api/payments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const statusClass: Record<AppointmentStatus, string> = {
  Pending: "text-status-pending",
  Confirmed: "text-status-confirmed",
  "In-Progress": "text-status-progress",
  Completed: "text-status-completed",
  Cancelled: "text-status-cancelled",
};

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const data = await listAppointments();
      setAppointments(data);
      setError("");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to load appointments",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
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

    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (appointment: Appointment) => {
    try {
      await cancelAppointment(appointment._id);
      toast.success("Appointment cancelled");
      await refresh();
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to cancel appointment",
      );
    }
  };

  const handlePay = async (appointment: Appointment) => {
    setPayingId(appointment._id);
    try {
      const checkoutUrl = await initPayment(appointment._id);
      window.location.assign(checkoutUrl);
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to start payment",
      );
      setPayingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        My appointments
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Upcoming and completed consultations, newest first.
      </p>

      <section className="mt-8" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && appointments.length === 0 && (
          <p className="text-small text-nirog-ink/70">
            No appointments yet. Book a specialist to get started.
          </p>
        )}

        <div className="mt-4 flex flex-col gap-3">
          {appointments.map((appointment) => (
            <Card key={appointment._id} className="border-nirog-mint">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-nirog-ink">
                    {appointment.doctorName} · {appointment.date}{" "}
                    {appointment.startTime}–{appointment.endTime}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    {appointment.bookingReference} · ৳{appointment.fee} ·{" "}
                    {appointment.mode}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className={statusClass[appointment.status]}
                  >
                    {appointment.status}
                  </Badge>
                  <Badge variant="outline">{appointment.paymentStatus}</Badge>
                  {appointment.status === "Pending" &&
                    appointment.paymentStatus === "Unpaid" && (
                      <Button
                        type="button"
                        disabled={payingId === appointment._id}
                        onClick={() => void handlePay(appointment)}
                      >
                        {payingId === appointment._id ? "Opening payment…" : "Pay now"}
                      </Button>
                    )}
                  {appointment.status === "Pending" && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void handleCancel(appointment)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
