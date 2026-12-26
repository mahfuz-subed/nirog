"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createAppointment } from "@/api/appointments";
import { getDoctor, type DoctorDetail } from "@/api/doctors";
import { initPayment } from "@/api/payments";
import type { Slot } from "@/api/slots";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SlotPicker } from "@/components/slot-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DoctorDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [doctor, setDoctor] = useState<DoctorDetail | null>(null);
  const [error, setError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [symptoms, setSymptoms] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const handleSelect = useCallback((slot: Slot | null) => {
    setSelectedSlot(slot);
  }, []);

  const handleBooking = async () => {
    if (!selectedSlot) return;
    setIsBooking(true);
    try {
      const appointment = await createAppointment({
        slotId: selectedSlot._id,
        symptoms: symptoms.trim() || undefined,
        medicalHistory: medicalHistory.trim() || undefined,
      });
      try {
        const checkoutUrl = await initPayment(appointment._id);
        window.location.assign(checkoutUrl);
      } catch (caught) {
        toast.error(
          caught instanceof Error
            ? `${caught.message} You can pay from My appointments.`
            : "Unable to start payment. You can pay from My appointments.",
        );
        router.push("/dashboard/patient/appointments");
      }
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Unable to book");
    } finally {
      setIsBooking(false);
    }
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await getDoctor(params.id);
        if (active) setDoctor(data);
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Unable to load doctor");
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [params.id]);

  if (error) {
    const notFound = error.toLowerCase().includes("doctor not found");
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-section font-semibold text-nirog-ink">
          {notFound ? "Doctor not found" : "Unable to load this profile"}
        </h1>
        <p className="mt-2 text-body text-nirog-ink/70">{error}</p>
        <Link
          href="/doctors"
          className={buttonVariants({ variant: "outline", className: "mt-6" })}
        >
          Back to specialists
        </Link>
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-lg border border-nirog-mint bg-nirog-mint/40" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Card className="border-nirog-mint">
        <CardHeader className="flex flex-row items-center gap-4">
          {doctor.profileImage ? (
            <Image
              src={doctor.profileImage}
              alt={`${doctor.name} avatar`}
              width={64}
              height={64}
              className="size-16 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-nirog-mint font-display text-page font-semibold text-nirog-primary">
              {doctor.name.charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <CardTitle className="font-display text-section">
              {doctor.name}
            </CardTitle>
            <p className="text-small text-nirog-ink/70">{doctor.qualification}</p>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{doctor.department}</Badge>
            <Badge variant="secondary">{doctor.location}</Badge>
            <Badge variant="secondary">Verified</Badge>
          </div>

          {doctor.bio && (
            <p className="text-body text-nirog-ink/80">{doctor.bio}</p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md bg-white/40 p-3 backdrop-blur-sm">
              <p className="text-caption text-nirog-ink/60">Consultation fee</p>
              <p className="font-display text-title font-semibold text-nirog-primary">
                ৳{doctor.fee}
              </p>
            </div>
            <div className="rounded-md bg-white/40 p-3 backdrop-blur-sm">
              <p className="text-caption text-nirog-ink/60">Patient rating</p>
              <p className="font-display text-title font-semibold text-nirog-primary">
                {doctor.rating === undefined ? "New" : `★ ${doctor.rating}`}
              </p>
            </div>
            <div className="rounded-md bg-white/40 p-3 backdrop-blur-sm">
              <p className="text-caption text-nirog-ink/60">Registration</p>
              <p className="text-small text-nirog-ink">{doctor.registrationNumber}</p>
            </div>
            <div className="rounded-md bg-white/40 p-3 backdrop-blur-sm">
              <p className="text-caption text-nirog-ink/60">Clinic</p>
              <p className="text-small text-nirog-ink">{doctor.clinicAffiliation}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <section id="book" className="mt-10 scroll-mt-20">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Book a consultation
        </h2>
        <p className="mt-2 text-body text-nirog-ink/70">
          Choose an available slot with {doctor.name} to continue to payment.
        </p>
        <div className="mt-4">
          <SlotPicker doctorId={doctor._id} onSelect={handleSelect} />
        </div>
        {selectedSlot && (
          <>
            <p className="mt-4 text-small text-nirog-primary">
              Selected: {selectedSlot.date} {selectedSlot.startTime}–
              {selectedSlot.endTime} · ৳{selectedSlot.fee}
            </p>
            <div className="mt-4 flex max-w-xl flex-col gap-3">
              <div>
                <label htmlFor="symptoms" className="text-small text-nirog-ink">
                  Symptoms
                </label>
                <Textarea
                  id="symptoms"
                  className="mt-1"
                  value={symptoms}
                  onChange={(event) => setSymptoms(event.target.value)}
                  placeholder="Describe what you are feeling"
                />
              </div>
              <div>
                <label htmlFor="history" className="text-small text-nirog-ink">
                  Relevant medical history (optional)
                </label>
                <Textarea
                  id="history"
                  className="mt-1"
                  value={medicalHistory}
                  onChange={(event) => setMedicalHistory(event.target.value)}
                  placeholder="Past conditions or medicines"
                />
              </div>
              <Button
                type="button"
                onClick={() => void handleBooking()}
                disabled={isBooking}
              >
                {isBooking ? "Booking…" : "Book this slot"}
              </Button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
