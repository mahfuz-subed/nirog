"use client";

import { useCallback, useEffect, useState } from "react";
import { searchDoctors } from "@/api/doctors";
import type { DoctorQuery, DoctorSearchResult } from "@/api/doctors";
import { DoctorFilters } from "@/components/doctor-filters";

export default function DoctorsPage() {
  const [query, setQuery] = useState<DoctorQuery>({});
  const [result, setResult] = useState<DoctorSearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const runSearch = useCallback(async (next: DoctorQuery) => {
    setIsLoading(true);
    setError("");
    try {
      setResult(await searchDoctors(next));
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to load specialists",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const initial = await searchDoctors({});
        if (active) setResult(initial);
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
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Find Specialists
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Browse verified doctors by department, location, and consultation fee.
      </p>

      <div className="mt-8">
        <DoctorFilters
          value={query}
          onChange={setQuery}
          onSearch={() => void runSearch(query)}
        />
      </div>

      <div className="mt-6" aria-live="polite">
        {isLoading && <p className="text-small text-nirog-ink/70">Loading…</p>}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {result && (
          <p className="text-small text-nirog-ink/70">
            {result.meta.total} specialists found
          </p>
        )}
      </div>
    </main>
  );
}
