"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import {
  listPublicDepartments,
  type PublicDepartment,
} from "@/api/departments";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<PublicDepartment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await listPublicDepartments();
        if (active) {
          setDepartments(data);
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
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Clinics &amp; Departments
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Explore the medical departments available on Nirog and find a verified
        specialist in each one.
      </p>

      <div className="mt-8" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading departments…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && departments.length === 0 && (
          <p className="text-small text-nirog-ink/70">
            No departments are active yet.
          </p>
        )}
        {!isLoading && !error && departments.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department) => (
              <Card
                key={department._id}
                id={department.slug}
                className="scroll-mt-24 border-nirog-mint"
              >
                <CardHeader>
                  <CardTitle className="font-display text-title">
                    {department.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <CardDescription>{department.description}</CardDescription>
                  <Link
                    href={`/doctors?department=${encodeURIComponent(department.slug)}`}
                    className={buttonVariants({
                      variant: "outline",
                      className: "w-fit",
                    })}
                  >
                    Find a specialist
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
