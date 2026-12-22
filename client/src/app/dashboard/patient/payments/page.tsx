"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { listAppointments, type Appointment } from "@/api/appointments";
import { getDoctor } from "@/api/doctors";
import { listHistory, type PaymentTransaction } from "@/api/payments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export default function PatientPaymentsPage() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [tx, appts] = await Promise.all([listHistory(), listAppointments()]);
        if (active) {
          setTransactions(tx);
          setAppointments(appts);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load payment history",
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

  const printReceipt = async (transaction: PaymentTransaction) => {
    const appointment = appointments.find(
      (item) => item.bookingReference === transaction.bookingReference,
    );
    if (!appointment) {
      toast.error("Appointment details are unavailable for this receipt");
      return;
    }

    try {
      const doctor = await getDoctor(appointment.doctorId);
      const win = window.open("", "_blank");
      if (!win) {
        toast.error("Allow pop-ups to open the receipt");
        return;
      }
      win.document.write(`<!doctype html>
<html><head><title>Receipt ${escapeHtml(transaction.bookingReference)}</title>
<style>body{font-family:Arial,sans-serif;max-width:640px;margin:40px auto;color:#101b16}
h1{color:#18794E}table{width:100%;border-collapse:collapse;margin-top:20px}
td{padding:8px;border-bottom:1px solid #ddf4e5}.total{font-weight:bold;font-size:18px}</style>
</head><body>
<h1>Nirog — Payment Receipt</h1>
<p>Booking reference: ${escapeHtml(transaction.bookingReference)}</p>
<p>Transaction ID: ${escapeHtml(transaction.transactionId)}</p>
<p>Doctor: ${escapeHtml(appointment.doctorName)}</p>
<p>Doctor registration: ${escapeHtml(doctor.registrationNumber)}</p>
<p>Date and time: ${escapeHtml(appointment.date)} ${escapeHtml(appointment.startTime)}–${escapeHtml(appointment.endTime)}</p>
<p>Mode: ${escapeHtml(appointment.mode)}</p>
<table>
<tr><td>Consultation fee</td><td>৳${appointment.fee}</td></tr>
<tr><td>Gateway</td><td>${escapeHtml(transaction.gateway)}</td></tr>
<tr><td>Payment status</td><td>${escapeHtml(transaction.paymentStatus)}</td></tr>
<tr class="total"><td>Total paid</td><td>৳${transaction.amount}</td></tr>
</table>
</body></html>`);
      win.document.close();
      win.focus();
      win.print();
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to build receipt",
      );
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Payment history
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Transaction records for your consultations.
      </p>

      <section className="mt-8" aria-live="polite">
        {isLoading && <p className="text-small text-nirog-ink/70">Loading…</p>}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && transactions.length === 0 && (
          <p className="text-small text-nirog-ink/70">
            No payment records yet.
          </p>
        )}

        <div className="mt-4 flex flex-col gap-3">
          {transactions.map((transaction) => (
            <Card key={transaction._id} className="border-nirog-mint">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-nirog-ink">
                    {transaction.bookingReference} · ৳{transaction.amount}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    {transaction.transactionId} ·{" "}
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    {transaction.paymentStatus}
                  </Badge>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void printReceipt(transaction)}
                  >
                    Receipt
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
