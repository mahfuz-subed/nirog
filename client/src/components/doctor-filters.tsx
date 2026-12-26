"use client";

import type { DoctorQuery } from "@/api/doctors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const labelClass = "text-small text-nirog-ink";

const sortLabels: Record<NonNullable<DoctorQuery["sort"]>, string> = {
  rating_desc: "Highest rated",
  fee_asc: "Fee: low to high",
  fee_desc: "Fee: high to low",
  name_asc: "Name: A to Z",
};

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

export function DoctorFilters({
  value,
  onChange,
  onSearch,
}: DoctorFiltersProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
      className="grid gap-4 rounded-lg border border-white/70 bg-white/40 p-4 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-3"
    >
      <div>
        <label htmlFor="q" className={labelClass}>
          Search by name
        </label>
        <Input
          id="q"
          type="search"
          className="mt-1"
          value={value.q ?? ""}
          onChange={(event) =>
            onChange({ ...value, q: event.target.value || undefined })
          }
        />
      </div>

      <div>
        <label htmlFor="specialty" className={labelClass}>
          Specialty
        </label>
        <Input
          id="specialty"
          type="search"
          placeholder="e.g. Cardiology, Neuro"
          className="mt-1"
          value={value.specialty ?? value.department ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              specialty: event.target.value || undefined,
              department: undefined,
            })
          }
        />
      </div>

      <div>
        <label htmlFor="location" className={labelClass}>
          Location
        </label>
        <Input
          id="location"
          type="text"
          className="mt-1"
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
        <Input
          id="minFee"
          type="number"
          min="0"
          className="mt-1"
          value={value.minFee ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              minFee: numberOrUndefined(event.target.value),
            })
          }
        />
      </div>

      <div>
        <label htmlFor="maxFee" className={labelClass}>
          Maximum fee
        </label>
        <Input
          id="maxFee"
          type="number"
          min="0"
          className="mt-1"
          value={value.maxFee ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              maxFee: numberOrUndefined(event.target.value),
            })
          }
        />
      </div>

      <div>
        <p className={labelClass}>Sort by</p>
        <Select
          value={value.sort ?? "rating_desc"}
          onValueChange={(next) =>
            onChange({ ...value, sort: next as DoctorQuery["sort"] })
          }
        >
          <SelectTrigger className="mt-1 w-full" aria-label="Sort by">
            <SelectValue>{sortLabels[value.sort ?? "rating_desc"]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rating_desc">Highest rated</SelectItem>
            <SelectItem value="fee_asc">Fee: low to high</SelectItem>
            <SelectItem value="fee_desc">Fee: high to low</SelectItem>
            <SelectItem value="name_asc">Name: A to Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <Button type="submit">Search specialists</Button>
      </div>
    </form>
  );
}
