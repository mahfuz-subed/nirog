"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { searchDoctors } from "@/api/doctors";
import type { DoctorSummary } from "@/api/doctors";
import { DoctorCard } from "@/components/doctor-card";

export function FeaturedDoctors() {
  const reducedMotion = useReducedMotion();
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await searchDoctors({ sort: "rating_desc", pageSize: 4 });
        if (active) setDoctors(result.data);
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load specialists",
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

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="font-display text-section font-semibold text-nirog-ink">
        Featured specialists
      </h2>
      <p className="mt-2 text-body text-nirog-ink/70">
        Verified doctors with the highest patient ratings on Nirog.
      </p>

      <div aria-live="polite">
        {isLoading && (
          <p className="mt-6 text-small text-nirog-ink/70">Loading…</p>
        )}
        {error && (
          <p className="mt-6 text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && doctors.length === 0 && (
          <p className="mt-6 text-small text-nirog-ink/70">
            No specialists are available yet.
          </p>
        )}
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {doctors.map((doctor) => (
          <DoctorCard key={doctor._id} doctor={doctor} />
        ))}
      </motion.div>
    </section>
  );
}
