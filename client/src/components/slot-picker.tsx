"use client";

import { useEffect, useState } from "react";
import { listPublicSlots, type Slot } from "@/api/slots";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SlotPickerProps {
  doctorId: string;
  onSelect: (slot: Slot | null) => void;
}

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function SlotPicker({ doctorId, onSelect }: SlotPickerProps) {
  const [date, setDate] = useState(today);
  const [allSlots, setAllSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await listPublicSlots(doctorId);
        if (!active) return;

        setAllSlots(data);
        const availableDates = [...new Set(data.map((slot) => slot.date))].sort();
        const currentDay = today();
        setDate(
          availableDates.includes(currentDay)
            ? currentDay
            : (availableDates[0] ?? currentDay),
        );
        setSelected(null);
        onSelect(null);
        setError("");
      } catch (caught) {
        if (active) {
          setSelected(null);
          onSelect(null);
          setError(
            caught instanceof Error ? caught.message : "Unable to load slots",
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
  }, [doctorId, onSelect]);

  const availableDates = [...new Set(allSlots.map((slot) => slot.date))].sort();
  const slots = allSlots.filter((slot) => slot.date === date);

  const chooseDate = (nextDate: string) => {
    setDate(nextDate);
    setSelected(null);
    onSelect(null);
  };

  const choose = (slot: Slot) => {
    setSelected(slot._id);
    onSelect(slot);
  };

  return (
    <div>
      <div className="max-w-xs">
        <label htmlFor="slot-date" className="text-small text-nirog-ink">
          Date
        </label>
        <Input
          id="slot-date"
          type="date"
          min={today()}
          className="mt-1"
          value={date}
          onChange={(event) => chooseDate(event.target.value)}
        />
      </div>

      {availableDates.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {availableDates.map((availableDate) => (
            <Button
              key={availableDate}
              type="button"
              size="sm"
              variant={date === availableDate ? "default" : "outline"}
              onClick={() => chooseDate(availableDate)}
            >
              {availableDate}
            </Button>
          ))}
        </div>
      )}

      <div className="mt-4" aria-live="polite">
        {isLoading && <p className="text-small text-nirog-ink/70">Loading…</p>}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && slots.length === 0 && (
          <p className="text-small text-nirog-ink/70">
            No available slots on this date. Try another day.
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          {slots.map((slot) => (
            <Button
              key={slot._id}
              type="button"
              variant={selected === slot._id ? "default" : "outline"}
              onClick={() => choose(slot)}
            >
              {slot.startTime}–{slot.endTime} · ৳{slot.fee} · {slot.mode}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
