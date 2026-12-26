"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createDepartment,
  listDepartments,
  updateDepartment,
  type Department,
  type DepartmentUpdate,
} from "@/api/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function DepartmentRow({
  department,
  onChanged,
}: {
  department: Department;
  onChanged: () => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [name, setName] = useState(department.name);
  const [description, setDescription] = useState(department.description);
  const [icon, setIcon] = useState(department.icon);

  const run = async (action: () => Promise<unknown>, message: string) => {
    setIsBusy(true);
    try {
      await action();
      toast.success(message);
      setIsEditing(false);
      await onChanged();
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "Unable to update department",
      );
    } finally {
      setIsBusy(false);
    }
  };

  if (isEditing) {
    return (
      <Card className="border-nirog-mint">
        <CardContent className="flex flex-col gap-2 p-4">
          <div className="flex flex-wrap gap-2">
            <Input
              aria-label="Department name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="max-w-xs"
            />
            <Input
              aria-label="Lucide icon name"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              className="max-w-xs"
            />
          </div>
          <Input
            aria-label="Department description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={
                isBusy ||
                name.trim() === "" ||
                description.trim() === "" ||
                icon.trim() === ""
              }
              onClick={() => {
                const changes: DepartmentUpdate = {
                  name: name.trim(),
                  description: description.trim(),
                  icon: icon.trim(),
                };
                void run(
                  () => updateDepartment(department._id, changes),
                  "Department updated",
                );
              }}
            >
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-nirog-mint">
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-nirog-ink">{department.name}</p>
            <Badge variant="outline">{department.slug}</Badge>
            <Badge variant="secondary">{department.icon}</Badge>
            <Badge
              variant="outline"
              className={
                department.isActive
                  ? "text-status-confirmed"
                  : "text-status-cancelled"
              }
            >
              {department.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
          <p className="mt-1 text-small text-nirog-ink/70">
            {department.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => setIsEditing(true)}
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() =>
              void run(
                () =>
                  updateDepartment(department._id, {
                    isActive: !department.isActive,
                  }),
                department.isActive
                  ? "Department deactivated"
                  : "Department activated",
              )
            }
          >
            {department.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");

  const load = async () => {
    try {
      const data = await listDepartments();
      setDepartments(data);
      setError("");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to load departments",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const data = await listDepartments();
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

    void initial();
    return () => {
      active = false;
    };
  }, []);

  const create = async () => {
    setIsSubmitting(true);
    try {
      await createDepartment({
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        icon: icon.trim(),
      });
      toast.success("Department created");
      setName("");
      setSlug("");
      setDescription("");
      setIcon("");
      setError("");
      await load();
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "Unable to create department",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Departments
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Manage clinical categories. Deactivate a department instead of deleting
        it so existing specialist links keep working.
      </p>

      <Card className="mt-6 border-nirog-mint">
        <CardHeader>
          <CardTitle className="text-body font-semibold text-nirog-ink">
            Add department
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Input
              aria-label="Name"
              placeholder="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="max-w-xs"
            />
            <Input
              aria-label="Slug"
              placeholder="Slug (e.g. radiology)"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              className="max-w-xs"
            />
            <Input
              aria-label="Lucide icon name"
              placeholder="Icon (e.g. scan-line)"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              className="max-w-xs"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Input
              aria-label="Description"
              placeholder="Clinical description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Button
              type="button"
              disabled={
                isSubmitting ||
                name.trim() === "" ||
                slug.trim() === "" ||
                description.trim() === "" ||
                icon.trim() === ""
              }
              onClick={() => void create()}
            >
              Create department
            </Button>
          </div>
          <p className="text-caption text-nirog-ink/60">
            Slug: letters, numbers and hyphens only (e.g. radiology). Icon: a
            Lucide icon name (e.g. scan-line).
          </p>
        </CardContent>
      </Card>

      <section className="mt-8" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading departments…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && departments.length === 0 && (
          <p className="text-small text-nirog-ink/70">No departments yet.</p>
        )}
        <div className="mt-4 flex flex-col gap-3">
          {departments.map((department) => (
            <DepartmentRow
              key={department._id}
              department={department}
              onChanged={load}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
