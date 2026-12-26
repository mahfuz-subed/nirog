"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createSlot,
  deleteSlot,
  listSlots,
  updateSlot,
  type Slot,
  type SlotInput,
} from "@/api/slots";
import { SlotForm } from "@/components/slot-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function OperatorSlotsPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [editing, setEditing] = useState<Slot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const data = await listSlots();
      setSlots(data);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load slots");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const data = await listSlots();
        if (active) {
          setSlots(data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Unable to load slots");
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

  const handleCreate = async (input: SlotInput) => {
    try {
      await createSlot(input);
      toast.success("Slot created");
      await refresh();
    } catch (caught) {
      toast.error(
        `Could not create slot: ${caught instanceof Error ? caught.message : "Unable to create slot"}`,
      );
    }
  };

  const handleUpdate = async (input: SlotInput) => {
    if (!editing) return;
    try {
      await updateSlot(editing._id, input);
      toast.success("Slot updated");
      setEditing(null);
      await refresh();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Unable to update slot");
    }
  };

  const handleDelete = async (slot: Slot) => {
    try {
      await deleteSlot(slot._id);
      toast.success("Slot deleted");
      if (editing?._id === slot._id) setEditing(null);
      await refresh();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Unable to delete slot");
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Manage slots
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Add consultation times patients can book. Overlapping slots are rejected.
      </p>

      <Card className="mt-8 border-nirog-mint">
        <CardHeader>
          <CardTitle className="font-display text-title">
            {editing ? "Edit slot" : "New slot"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SlotForm
            key={editing?._id ?? "new"}
            initial={
              editing
                ? {
                    date: editing.date,
                    startTime: editing.startTime,
                    endTime: editing.endTime,
                    fee: editing.fee,
                    mode: editing.mode,
                  }
                : null
            }
            onSubmit={editing ? handleUpdate : handleCreate}
            onCancel={editing ? () => setEditing(null) : undefined}
          />
        </CardContent>
      </Card>

      <section className="mt-10" aria-live="polite">
        <h2 className="font-display text-section font-semibold text-nirog-ink">
          Scheduled slots
        </h2>
        {isLoading && (
          <p className="mt-4 text-small text-nirog-ink/70">Loading…</p>
        )}
        {error && (
          <p className="mt-4 text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && slots.length === 0 && (
          <p className="mt-4 text-small text-nirog-ink/70">
            No slots yet. Add one above.
          </p>
        )}

        <div className="mt-4 flex flex-col gap-3">
          {slots.map((slot) => (
            <Card key={slot._id} className="border-nirog-mint">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-nirog-ink">
                    {slot.date} · {slot.startTime}–{slot.endTime}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    ৳{slot.fee} · {slot.clinicAffiliation}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{slot.mode}</Badge>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(slot)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleDelete(slot)}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
