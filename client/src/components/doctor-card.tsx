import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarDays, MapPin, Star } from "lucide-react";
import type { DoctorSummary } from "@/api/doctors";

export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  const detailHref = `/doctors/${doctor._id}`;

  return (
    <article className="group relative flex min-h-96 flex-col justify-end overflow-hidden rounded-xl bg-nirog-forest text-white ring-[5px] ring-white shadow-[0_6px_22px_rgba(16,27,22,0.12)]">
      {doctor.profileImage ? (
        <Image
          src={doctor.profileImage}
          alt={`${doctor.name} portrait`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center bg-nirog-forest"
          aria-hidden="true"
        >
          <span className="font-display text-7xl font-semibold text-nirog-lime/35">
            {doctor.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div
        className="absolute inset-0 bg-gradient-to-t from-nirog-ink/90 via-nirog-ink/45 to-transparent"
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-2 p-5">
        <div className="flex items-center gap-4 text-small text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden="true" />
            {doctor.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star className="size-3.5" aria-hidden="true" />
            {doctor.rating === undefined ? "New" : doctor.rating}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <h3 className="font-display text-title font-semibold leading-snug">
            {doctor.name}
          </h3>
          <BadgeCheck
            className="size-5 shrink-0 text-nirog-lime"
            aria-hidden="true"
          />
          <span className="sr-only">Verified specialist</span>
        </div>

        <p className="line-clamp-2 text-small text-white/85">
          {doctor.qualification}
        </p>

        <Link
          href={detailHref}
          className="after:absolute after:inset-0 mt-2 inline-flex w-fit items-center justify-center gap-2 rounded-md bg-white px-4 py-2.5 text-small font-medium text-nirog-ink transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nirog-lime"
        >
          <CalendarDays className="size-4" strokeWidth={1.8} aria-hidden="true" />
          Book an Appointment
        </Link>
      </div>
    </article>
  );
}
