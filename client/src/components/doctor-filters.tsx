"use client";

import type { DoctorQuery } from "@/api/doctors";

const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

const fieldClass =
  "mt-1 w-full rounded-md border border-nirog-mint px-3 py-2 text-small text-nirog-ink focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20";

const labelClass = "text-small text-nirog-ink";

function numberOrUndefined(value: string): number | undefined {
  if (value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

interface DoctorFiltersProps {
  value: DoctorQuery;
  onChange: (next: DoctorQuery) => void;
  onSearch: () => void;
}

export function DoctorFilters({ value, onChange, onSearch }: DoctorFiltersProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
      className="grid gap-4 rounded-lg border border-nirog-mint bg-white p-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <div>
        <label htmlFor="q" className={labelClass}>
          Search by name
        </label>
        <input
          id="q"
          name="q"
          type="search"
          className={fieldClass}
          value={value.q ?? ""}
          onChange={(event) =>
            onChange({ ...value, q: event.target.value || undefined })
          }
        />
      </div>

      <div>
        <label htmlFor="department" className={labelClass}>
          Department
        </label>
        <select
          id="department"
          name="department"
          className={fieldClass}
          value={value.department ?? ""}
          onChange={(event) =>
            onChange({ ...value, department: event.target.value || undefined })
          }
        >
          <option value="">All departments</option>
          {departments.map((department) => (
            <option
              key={department}
              value={department.toLowerCase().replace(/\s+/g, "-")}
            >
              {department}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="location" className={labelClass}>
          Location
        </label>
        <input
          id="location"
          name="location"
          type="text"
          className={fieldClass}
          value={value.location ?? ""}
          onChange={(event) =>
            onChange({ ...value, location: event.target.value || undefined })
          }
        />
      </div>

      <div>
        <label htmlFor="minFee" className={labelClass}>
          Minimum fee
        </label>
        <input
          id="minFee"
          name="minFee"
          type="number"
          min="0"
          className={fieldClass}
          value={value.minFee ?? ""}
          onChange={(event) =>
            onChange({ ...value, minFee: numberOrUndefined(event.target.value) })
          }
        />
      </div>

      <div>
        <label htmlFor="maxFee" className={labelClass}>
          Maximum fee
        </label>
        <input
          id="maxFee"
          name="maxFee"
          type="number"
          min="0"
          className={fieldClass}
          value={value.maxFee ?? ""}
          onChange={(event) =>
            onChange({ ...value, maxFee: numberOrUndefined(event.target.value) })
          }
        />
      </div>

      <div>
        <label htmlFor="sort" className={labelClass}>
          Sort by
        </label>
        <select
          id="sort"
          name="sort"
          className={fieldClass}
          value={value.sort ?? "rating_desc"}
          onChange={(event) =>
            onChange({
              ...value,
              sort: event.target.value as DoctorQuery["sort"],
            })
          }
        >
          <option value="rating_desc">Highest rated</option>
          <option value="fee_asc">Fee: low to high</option>
          <option value="fee_desc">Fee: high to low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <button
          type="submit"
          className="rounded-md bg-nirog-primary px-6 py-2 text-small font-medium text-white transition-colors hover:bg-nirog-forest"
        >
          Search specialists
        </button>
      </div>
    </form>
  );
}
