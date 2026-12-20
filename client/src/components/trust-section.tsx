"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const metrics = [
  { target: 10000, decimals: 0, suffix: "+", label: "Consultations completed" },
  { target: 98.4, decimals: 1, suffix: "%", label: "Patient satisfaction" },
  { target: 2500, decimals: 0, suffix: "+", label: "Verified specialists" },
  { target: 4.9, decimals: 1, suffix: "/5", label: "Average rating" },
];

function formatMetric(
  value: number,
  decimals: number,
  suffix: string,
): string {
  return (
    value.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + suffix
  );
}

function CountUp({
  target,
  decimals,
  suffix,
}: {
  target: number;
  decimals: number;
  suffix: string;
}) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(() =>
    formatMetric(reducedMotion ? target : 0, decimals, suffix),
  );

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const controls = animate(0, target, {
      duration: 1.6,
      ease: "easeOut",
      onUpdate: (value) => setDisplay(formatMetric(value, decimals, suffix)),
    });
    return () => controls.stop();
  }, [target, decimals, suffix, reducedMotion]);

  return <span>{display}</span>;
}

const testimonials = [
  {
    quote:
      "I found a cardiologist in Sylhet with available slots the same evening. The consultation was clear and the prescription arrived straight after.",
    name: "Rahima Begum",
    detail: "Patient, Cardiology consultation",
  },
  {
    quote:
      "The video consultation saved me a long trip. I could see the doctor's fee and qualifications before booking, which made the choice easy.",
    name: "Tanvir Ahmed",
    detail: "Patient, Online consultation",
  },
  {
    quote:
      "After my knee injury, Nirog showed me three orthopedic specialists with real availability. The whole booking took a couple of minutes.",
    name: "Shamima Akter",
    detail: "Patient, Orthopedics consultation",
  },
];

export function TrustSection() {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label} className="border-nirog-mint text-center">
            <CardContent className="p-5">
              <p className="font-display text-section font-bold text-nirog-primary">
                <CountUp
                  target={metric.target}
                  decimals={metric.decimals}
                  suffix={metric.suffix}
                />
              </p>
              <p className="mt-1 text-small text-nirog-ink/70">{metric.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-14">
        <h2 className="text-center font-display text-section font-semibold text-nirog-ink">
          What patients say
        </h2>
        <Card className="mx-auto mt-6 max-w-2xl border-nirog-mint">
          <CardContent className="p-6 text-center">
            <p className="text-body text-nirog-ink">“{current.quote}”</p>
            <p className="mt-4 text-small text-nirog-ink/70">
              {current.name} — {current.detail}
            </p>
          </CardContent>
        </Card>

        <div className="mt-4 flex items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous testimonial"
            onClick={() =>
              setIndex((value) =>
                (value - 1 + testimonials.length) % testimonials.length,
              )
            }
          >
            ‹
          </Button>
          <span className="text-small text-nirog-ink/70">
            {index + 1} / {testimonials.length}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next testimonial"
            onClick={() =>
              setIndex((value) => (value + 1) % testimonials.length)
            }
          >
            ›
          </Button>
        </div>
      </div>
    </section>
  );
}
