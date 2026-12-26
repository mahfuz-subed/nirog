"use client";

import type { FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

const heroImage =
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80";

export function Hero() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const specialty = String(data.get("specialty") ?? "").trim();
    const city = String(data.get("city") ?? "").trim();

    if (specialty) params.set("specialty", specialty);
    if (city) params.set("city", city);

    const query = params.toString();
    router.push(query ? `/doctors?${query}` : "/doctors");
  };

  const entrance = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, ease: "easeOut" as const },
      };

  const searchEntrance = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 36, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: {
          duration: 0.7,
          delay: 0.18,
          ease: [0.22, 1, 0.36, 1] as const,
        },
      };

  return (
    <section className="relative isolate flex min-h-screen items-center overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src={heroImage}
          alt="Doctor consulting with a patient"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-nirog-ink/60" />
      </div>

      <div className="mx-auto w-full max-w-4xl px-4 py-24 text-center sm:px-6 lg:py-32">
        <motion.h1
          {...entrance}
          className="font-display text-hero font-bold leading-tight tracking-tight text-white sm:text-5xl"
        >
          The right specialists, right when you need them
        </motion.h1>

        <motion.p
          {...entrance}
          className="mx-auto mt-5 max-w-2xl text-body text-white/85"
        >
          Search verified doctors, see real availability, and book a
          consultation in minutes.
        </motion.p>

        <motion.form
          {...searchEntrance}
          onSubmit={handleSubmit}
          className="mt-9 grid gap-3 rounded-lg border border-white/70 bg-white/70 p-3 text-left shadow-lg backdrop-blur-md sm:grid-cols-[1fr_1fr_auto]"
        >
          <div>
            <label htmlFor="specialty" className="sr-only">
              Specialty
            </label>
            <input
              id="specialty"
              name="specialty"
              type="text"
              placeholder="Specialty (e.g. Cardiology)"
              className="w-full rounded-md border border-nirog-mint px-4 py-3 text-body text-nirog-ink placeholder:text-nirog-ink/50 focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20"
            />
          </div>
          <div>
            <label htmlFor="city" className="sr-only">
              City
            </label>
            <input
              id="city"
              name="city"
              type="text"
              placeholder="City"
              className="w-full rounded-md border border-nirog-mint px-4 py-3 text-body text-nirog-ink placeholder:text-nirog-ink/50 focus:border-nirog-primary focus:outline-none focus:ring-2 focus:ring-nirog-primary/20"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-nirog-primary px-6 py-3 text-small font-medium text-white transition-colors hover:bg-nirog-forest"
          >
            <Search size={18} strokeWidth={1.8} aria-hidden="true" />
            Search
          </button>
        </motion.form>

        <motion.div {...entrance} className="mt-5">
          <Link
            href="/doctors"
            className="text-small font-medium text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
          >
            Browse all specialists
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
