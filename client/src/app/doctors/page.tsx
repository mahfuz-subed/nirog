"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { searchDoctors } from "@/api/doctors";
import type { DoctorQuery, DoctorSearchResult } from "@/api/doctors";
import { Button } from "@/components/ui/button";
import { DoctorCard } from "@/components/doctor-card";
import { DoctorFilters } from "@/components/doctor-filters";

function DoctorsContent() {
  const searchParams = useSearchParams();

  const initialQuery = useMemo<DoctorQuery>(
    () => ({
      q: searchParams.get("q") ?? undefined,
      specialty: searchParams.get("specialty") ?? undefined,
      location:
        searchParams.get("city") ?? searchParams.get("location") ?? undefined,
      department: searchParams.get("department") ?? undefined,
    }),
    [searchParams],
  );

  const [query, setQuery] = useState<DoctorQuery>(initialQuery);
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

  const handleSearch = () => {
    const next = { ...query, page: 1 };
    setQuery(next);
    void runSearch(next);
  };

  const goToPage = (page: number) => {
    const next = { ...query, page };
    setQuery(next);
    void runSearch(next);
  };

  const currentPage = query.page ?? 1;
  const totalPages = result?.meta.totalPages ?? 0;

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const initial = await searchDoctors(initialQuery);
        if (active) {
          setQuery(initialQuery);
          setResult(initial);
        }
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
  }, [initialQuery]);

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
          onSearch={handleSearch}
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
          <>
            <p className="text-small text-nirog-ink/70">
              {result.meta.total} specialists found
            </p>
            {result.data.length === 0 ? (
              <p className="mt-4 text-small text-nirog-ink/70">
                No specialists match these filters. Try a different department
                or location.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.data.map((doctor) => (
                  <DoctorCard key={doctor._id} doctor={doctor} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {result && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button
            type="button"
            variant="outline"
            disabled={currentPage <= 1 || isLoading}
            onClick={() => goToPage(currentPage - 1)}
          >
            Previous
          </Button>
          <span className="text-small text-nirog-ink/70">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={currentPage >= totalPages || isLoading}
            onClick={() => goToPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </main>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-12 text-small text-nirog-ink/70">
          Loading specialists…
        </main>
      }
    >
      <DoctorsContent />
    </Suspense>
  );
}
