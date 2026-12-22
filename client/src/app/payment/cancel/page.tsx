import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <main className="mx-auto flex max-w-xl items-center px-4 py-16">
      <Card className="w-full border-nirog-mint text-center">
        <CardHeader>
          <CardTitle className="font-display text-section text-status-pending">
            Payment cancelled
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-body text-nirog-ink/70">
            You cancelled the payment. Your appointment is still pending and can
            be paid for later or cancelled.
          </p>
          <Link
            href="/dashboard/patient/appointments"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to appointments
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
