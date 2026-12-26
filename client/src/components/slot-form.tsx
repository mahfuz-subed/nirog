"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SlotInput } from "@/api/slots";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SlotFormProps {
  initial?: SlotInput | null;
  onSubmit: (input: SlotInput) => Promise<void>;
  onCancel?: () => void;
}

const labelClass = "text-small text-nirog-ink";

export function SlotForm({ initial, onSubmit, onCancel }: SlotFormProps) {
  const [date, setDate] = useState(initial?.date ?? "");
  const [startTime, setStartTime] = useState(initial?.startTime ?? "");
  const [endTime, setEndTime] = useState(initial?.endTime ?? "");
  const [fee, setFee] = useState(String(initial?.fee ?? ""));
  const [mode, setMode] = useState<SlotInput["mode"]>(
    initial?.mode ?? "Online",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    let active = true;

    const setToday = async () => {
      await Promise.resolve();
      if (!active) return;
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      setMinDate(`${year}-${month}-${day}`);
    };

    void setToday();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({
        date,
        startTime,
        endTime,
        fee: Number(fee),
        mode,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-lg border border-white/70 bg-white/40 p-4 backdrop-blur-md sm:grid-cols-2"
    >
      <div>
        <label htmlFor="slot-date" className={labelClass}>
          Date
        </label>
        <Input
          id="slot-date"
          type="date"
          required
          min={minDate}
          className="mt-1"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </div>

      <div>
        <p className={labelClass}>Mode</p>
        <Select
          value={mode}
          onValueChange={(next) =>
            setMode(next === "In-Person" ? "In-Person" : "Online")
          }
        >
          <SelectTrigger className="mt-1 w-full" aria-label="Mode">
            <SelectValue>{mode}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Online">Online</SelectItem>
            <SelectItem value="In-Person">In-Person</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <label htmlFor="slot-start" className={labelClass}>
          Start time
        </label>
        <Input
          id="slot-start"
          type="time"
          required
          className="mt-1"
          value={startTime}
          onChange={(event) => setStartTime(event.target.value)}
        />
      </div>

      <div>
        <label htmlFor="slot-end" className={labelClass}>
          End time
        </label>
        <Input
          id="slot-end"
          type="time"
          required
          className="mt-1"
          value={endTime}
          onChange={(event) => setEndTime(event.target.value)}
        />
      </div>

      <div>
        <label htmlFor="slot-fee" className={labelClass}>
          Consultation fee
        </label>
        <Input
          id="slot-fee"
          type="number"
          min="0"
          required
          className="mt-1"
          value={fee}
          onChange={(event) => setFee(event.target.value)}
        />
      </div>

      <div className="flex items-end gap-2 sm:col-span-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save slot"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
