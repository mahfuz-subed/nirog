"use client";

import { useEffect, useState } from "react";
import {
  listAdminTransactions,
  type AdminTransaction,
  type AdminTransactionListResult,
} from "@/api/admin";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const paymentStatusClass: Record<AdminTransaction["paymentStatus"], string> = {
  Paid: "text-status-confirmed",
  Unpaid: "text-status-pending",
  Failed: "text-status-cancelled",
  Cancelled: "text-status-cancelled",
};

export default function AdminTransactionsPage() {
  const [result, setResult] = useState<AdminTransactionListResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const data = await listAdminTransactions();
        if (active) {
          setResult(data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load transactions",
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

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Transaction audit
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Sandbox gateway records, newest first.
      </p>

      {result && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Records", value: String(result.meta.count) },
            {
              label: "Paid transactions",
              value: String(result.meta.paidCount),
            },
            { label: "Paid revenue", value: `৳${result.meta.paidTotal}` },
          ].map((item) => (
            <Card key={item.label} className="border-nirog-mint">
              <CardHeader>
                <CardTitle className="text-small text-nirog-ink/70">
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-display text-section font-bold text-nirog-primary">
                  {item.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <section className="mt-8" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading transactions…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && result?.data.length === 0 && (
          <p className="text-small text-nirog-ink/70">No transactions yet.</p>
        )}
        <div className="mt-4 flex flex-col gap-3">
          {result?.data.map((transaction) => (
            <Card key={transaction._id} className="border-nirog-mint">
              <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-nirog-ink">
                    {transaction.bookingReference} · ৳{transaction.amount}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    {transaction.patientName || "Patient"}{" "}
                    {transaction.patientEmail &&
                      `(${transaction.patientEmail})`}{" "}
                    · {transaction.gateway} · {transaction.transactionId}
                  </p>
                  <p className="text-small text-nirog-ink/70">
                    {transaction.paidAt
                      ? `Paid ${new Date(transaction.paidAt).toLocaleString()}`
                      : `Recorded ${new Date(transaction.createdAt).toLocaleString()}`}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className={paymentStatusClass[transaction.paymentStatus]}
                >
                  {transaction.paymentStatus}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
