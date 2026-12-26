"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  issuePrescription,
  listQueue,
  setAttendance,
  updateAppointmentStatus,
  type Appointment,
  type AppointmentStatus,
} from "@/api/appointments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const statusClass: Record<AppointmentStatus, string> = {
  Pending: "text-status-pending",
  Confirmed: "text-status-confirmed",
  "In-Progress": "text-status-progress",
  Completed: "text-status-completed",
  Cancelled: "text-status-cancelled",
};

function QueueRow({
  appointment,
  onChanged,
}: {
  appointment: Appointment;
  onChanged: () => Promise<void>;
}) {
  const [prescription, setPrescription] = useState("");
  const [noteUrl, setNoteUrl] = useState("");

  const run = async (action: () => Promise<unknown>, message: string) => {
    try {
      await action();
      toast.success(message);
      await onChanged();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Action failed");
    }
  };

  const canAdvance =
    appointment.status === "Confirmed" || appointment.status === "In-Progress";

  return (
    <Card className="border-nirog-mint">
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-medium text-nirog-ink">
              {appointment.bookingReference}
            </p>
            <p className="text-small text-nirog-ink/70">
              {appointment.date} · {appointment.startTime}–{appointment.endTime}{" "}
              · ৳{appointment.fee}
            </p>
          </div>
          <Badge variant="secondary" className={statusClass[appointment.status]}>
            {appointment.status}
          </Badge>
        </div>

        {(appointment.symptoms || appointment.medicalHistory) && (
          <div className="rounded-md bg-white/40 p-3 text-small text-nirog-ink/70 backdrop-blur-sm">
            {appointment.symptoms && <p>Symptoms: {appointment.symptoms}</p>}
            {appointment.medicalHistory && (
              <p>History: {appointment.medicalHistory}</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              void run(
                () => setAttendance(appointment._id, !appointment.attendance),
                "Attendance updated",
              )
            }
          >
            Attendance: {appointment.attendance ? "Yes" : "No"}
          </Button>
          {appointment.status === "Confirmed" && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                void run(
                  () => updateAppointmentStatus(appointment._id, "In-Progress"),
                  "Consultation started",
                )
              }
            >
              Start consultation
            </Button>
          )}
          {appointment.status === "In-Progress" && (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                void run(
                  () => updateAppointmentStatus(appointment._id, "Completed"),
                  "Consultation completed",
                )
              }
            >
              Mark completed
            </Button>
          )}
        </div>

        {canAdvance && (
          <div className="flex flex-wrap gap-2 border-t border-nirog-mint pt-3">
            <Input
              aria-label="Prescription"
              placeholder="Prescription"
              value={prescription}
              onChange={(event) => setPrescription(event.target.value)}
              className="max-w-xs"
            />
            <Input
              aria-label="Consultation note URL"
              placeholder="Note URL (optional)"
              value={noteUrl}
              onChange={(event) => setNoteUrl(event.target.value)}
              className="max-w-xs"
            />
            <Button
              type="button"
              disabled={prescription.trim() === ""}
              onClick={() =>
                void run(
                  () =>
                    issuePrescription(
                      appointment._id,
                      prescription.trim(),
                      noteUrl.trim() || undefined,
                    ),
                  "Prescription saved",
                )
              }
            >
              Save prescription
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function OperatorPatientsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [date, setDate] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (filter?: string) => {
    try {
      const data = await listQueue(filter || undefined);
      setAppointments(data);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load queue");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const data = await listQueue();
        if (active) {
          setAppointments(data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : "Unable to load queue",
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
        Patient queue
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Scheduled patients, symptom notes, and consultation progress.
      </p>

      <div className="mt-6 max-w-xs">
        <Input
          type="date"
          aria-label="Filter by date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            void load(event.target.value);
          }}
        />
      </div>

      <section className="mt-6" aria-live="polite">
        {isLoading && <p className="text-small text-nirog-ink/70">Loading…</p>}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && appointments.length === 0 && (
          <p className="text-small text-nirog-ink/70">
            No appointments in the queue.
          </p>
        )}
        <div className="mt-4 flex flex-col gap-3">
          {appointments.map((appointment) => (
            <QueueRow
              key={appointment._id}
              appointment={appointment}
              onChanged={() => load(date)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
