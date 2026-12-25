"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  listAdminUsers,
  listPendingDoctors,
  reviewDoctor,
  setUserSuspended,
  type PendingDoctor,
} from "@/api/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function DoctorReviewCard({
  doctor,
  isSuspended,
  onReviewed,
  onSuspensionChanged,
}: {
  doctor: PendingDoctor;
  isSuspended: boolean;
  onReviewed: (id: string) => void;
  onSuspensionChanged: (userId: string, isSuspended: boolean) => void;
}) {
  const [isBusy, setIsBusy] = useState(false);

  const decide = async (isVerified: boolean) => {
    setIsBusy(true);
    try {
      await reviewDoctor(doctor._id, isVerified);
      toast.success(
        isVerified
          ? `${doctor.name} approved`
          : `${doctor.name} application rejected`,
      );
      onReviewed(doctor._id);
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "Unable to review application",
      );
    } finally {
      setIsBusy(false);
    }
  };

  const toggleSuspension = async () => {
    setIsBusy(true);
    try {
      await setUserSuspended(doctor.userId, !isSuspended);
      toast.success(
        isSuspended ? `${doctor.name} reactivated` : `${doctor.name} suspended`,
      );
      onSuspensionChanged(doctor.userId, !isSuspended);
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "Unable to update suspension",
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Card className="flex min-h-56 flex-col justify-between border-nirog-mint">
      <CardContent className="flex flex-col gap-3 p-4">
        <div>
          <p className="font-display text-body font-semibold text-nirog-ink">
            {doctor.name}
          </p>
          <p className="text-small text-nirog-ink/70">
            {doctor.qualification} · {doctor.department}
          </p>
        </div>
        <div className="text-small text-nirog-ink/70">
          <p>
            Registration: {doctor.registrationNumber} · Fee: ৳{doctor.fee}
          </p>
          <p>
            {doctor.clinicAffiliation} · {doctor.location}
          </p>
          {doctor.bio && <p className="mt-1">{doctor.bio}</p>}
          {doctor.licenseDocumentUrl && (
            <a
              href={doctor.licenseDocumentUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block font-medium text-nirog-primary underline underline-offset-4"
            >
              View licence document
            </a>
          )}
        </div>
      </CardContent>
      <CardContent className="flex flex-wrap gap-2 p-4 pt-0">
        <Button
          type="button"
          disabled={isBusy}
          onClick={() => void decide(true)}
        >
          Approve
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={() => void decide(false)}
        >
          Reject
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={() => void toggleSuspension()}
        >
          {isSuspended ? "Reactivate" : "Suspend"}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<PendingDoctor[]>([]);
  const [suspendedUsers, setSuspendedUsers] = useState<Record<string, boolean>>(
    {},
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const [pending, users] = await Promise.all([
          listPendingDoctors(),
          listAdminUsers(),
        ]);
        if (active) {
          setDoctors(pending);
          setSuspendedUsers(
            Object.fromEntries(
              users.data
                .filter((user) => user.isSuspended)
                .map((user) => [user._id, true]),
            ),
          );
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load verification queue",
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

  const removeReviewed = (id: string) => {
    setDoctors((current) => current.filter((doctor) => doctor._id !== id));
  };

  const updateSuspension = (userId: string, isSuspended: boolean) => {
    setSuspendedUsers((current) => ({ ...current, [userId]: isSuspended }));
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Doctor verification
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Review operator applications and licence documents before approving them
        to the public catalog.
      </p>

      <section className="mt-6" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading applications…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && doctors.length === 0 && (
          <p className="text-small text-nirog-ink/70">
            No pending applications.
          </p>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {doctors.map((doctor) => (
            <DoctorReviewCard
              key={doctor._id}
              doctor={doctor}
              isSuspended={Boolean(suspendedUsers[doctor.userId])}
              onReviewed={removeReviewed}
              onSuspensionChanged={updateSuspension}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
