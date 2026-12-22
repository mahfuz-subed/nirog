import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PaymentSuccessPage() {
  return (
    <main className="mx-auto flex max-w-xl items-center px-4 py-16">
      <Card className="w-full border-nirog-mint text-center">
        <CardHeader>
          <CardTitle className="font-display text-section text-nirog-primary">
            Payment successful
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-body text-nirog-ink/70">
            Your appointment is confirmed. You can view it in your appointments.
          </p>
          <Link
            href="/dashboard/patient/appointments"
            className={buttonVariants({})}
          >
            View my appointments
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
