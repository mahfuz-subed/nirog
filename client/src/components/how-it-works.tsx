import { CalendarDays, CreditCard, Search, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const steps = [
  {
    icon: Search,
    title: "Find a doctor",
    description: "Search verified specialists by name, department, or city.",
  },
  {
    icon: CalendarDays,
    title: "Pick a slot",
    description: "Choose an available date and time that suits you.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    description: "Confirm your booking with a quick sandbox payment.",
  },
  {
    icon: Video,
    title: "Get consultation",
    description: "Meet your doctor in person or over a video call.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
    >
      <h2 className="text-center font-display text-section font-semibold text-nirog-ink">
        How Nirog works
      </h2>
      <p className="mt-2 text-center text-body text-nirog-ink/70">
        From search to consultation in four clear steps.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <Card key={step.title} className="border-nirog-mint">
            <CardHeader>
              <Badge variant="secondary" className="w-fit">
                Step {index + 1}
              </Badge>
              <step.icon
                size={28}
                strokeWidth={1.5}
                className="mt-3 text-nirog-primary"
                aria-hidden="true"
              />
              <CardTitle className="font-display text-title">
                {step.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{step.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
