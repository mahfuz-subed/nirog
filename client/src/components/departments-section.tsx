"use client";

import { useEffect, useState } from "react";
import { listPublicDepartments, type PublicDepartment } from "@/api/departments";
import { DepartmentCard } from "@/components/department-card";

const pexelsPhoto = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;
const unsplashPhoto = (id: string) =>
  `https://images.unsplash.com/${id}?w=900&q=80`;

const photos: Record<string, { image: string; imageAlt: string }> = {
  cardiology: {
    image: pexelsPhoto(8460088),
    imageAlt: "ECG machine and anatomical heart model in a treatment room",
  },
  neurology: {
    image: pexelsPhoto(7088524),
    imageAlt: "Doctor reviewing a brain scan at a clinical workstation",
  },
  pediatrics: {
    image: pexelsPhoto(8460049),
    imageAlt: "Pediatrician checking a young child with a parent present",
  },
  dermatology: {
    image: pexelsPhoto(7446669),
    imageAlt: "Dermatologist examining a patient's skin",
  },
  orthopedics: {
    image: unsplashPhoto("photo-1588776814546-1ffcf47267a5"),
    imageAlt: "Doctor reviewing orthopedic X-rays",
  },
  "general-medicine": {
    image: unsplashPhoto("photo-1576091160550-2173dba999ef"),
    imageAlt: "Stethoscope and clinical notes on a consultation desk",
  },
};

export function DepartmentsSection() {
  const [departments, setDepartments] = useState<PublicDepartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await listPublicDepartments();
        if (active) {
          setDepartments(data.slice(0, 6));
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load departments",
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
      <div className="flex flex-col gap-3 border-b border-nirog-mint pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-caption font-medium uppercase tracking-[0.2em] text-nirog-primary">
            Specialties
          </p>
          <h2 className="mt-2 font-display text-section font-semibold text-nirog-ink">
            Browse by department
          </h2>
        </div>
        <p className="max-w-sm text-small text-nirog-ink/70">
          Verified specialists across our clinical departments, available for
          in-person or online consultation.
        </p>
      </div>

      <div aria-live="polite">
        {isLoading && (
          <p className="mt-8 text-small text-nirog-ink/70">
            Loading departments…
          </p>
        )}
        {error && (
          <p className="mt-8 text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && departments.length === 0 && (
          <p className="mt-8 text-small text-nirog-ink/70">
            No departments are active yet.
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((department, position) => {
          const photo = photos[department.slug];
          return (
            <DepartmentCard
              key={department._id}
              name={department.name}
              href={`/doctors?department=${encodeURIComponent(department.slug)}`}
              focus={department.description}
              image={photo?.image}
              imageAlt={photo?.imageAlt}
              index={String(position + 1).padStart(2, "0")}
            />
          );
        })}
      </div>
    </section>
  );
}
