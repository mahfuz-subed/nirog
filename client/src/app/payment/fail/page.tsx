import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentFailPage() {
  return (
    <main className="mx-auto flex max-w-xl items-center px-4 py-16">
      <Card className="w-full border-nirog-mint text-center">
        <CardHeader>
          <CardTitle className="font-display text-section text-status-cancelled">
            Payment failed
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-body text-nirog-ink/70">
            Your payment could not be completed and the appointment was not
            confirmed. Please try again from your appointments.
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
