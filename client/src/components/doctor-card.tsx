import Image from "next/image";
import Link from "next/link";
import type { DoctorSummary } from "@/api/doctors";

export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  return (
    <Link
      href={`/doctors/${doctor._id}`}
      className="flex min-h-56 flex-col justify-between rounded-lg border border-nirog-mint bg-white p-5 transition-colors hover:border-nirog-primary"
    >
      <div className="flex items-start gap-3">
        {doctor.profileImage ? (
          <Image
            src={doctor.profileImage}
            alt={`${doctor.name} avatar`}
            width={48}
            height={48}
            className="size-12 rounded-full object-cover"
          />
        ) : (
          <span className="flex size-12 items-center justify-center rounded-full bg-nirog-mint font-display text-title font-semibold text-nirog-primary">
            {doctor.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div>
          <p className="font-display text-title font-semibold text-nirog-ink">
            {doctor.name}
          </p>
          <p className="text-small text-nirog-ink/70">{doctor.qualification}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full bg-nirog-mint px-2 py-1 text-caption text-nirog-primary">
          {doctor.department}
        </span>
        <span className="rounded-full bg-nirog-mint px-2 py-1 text-caption text-nirog-primary">
          {doctor.location}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between border-t border-nirog-mint pt-3">
        <div>
          <p className="text-caption text-nirog-ink/60">Consultation fee</p>
          <p className="font-display text-title font-semibold text-nirog-primary">
            ৳{doctor.fee}
          </p>
        </div>
        <p className="text-small text-nirog-ink/70">
          {doctor.rating === undefined ? "New" : `★ ${doctor.rating}`}
        </p>
      </div>
    </Link>
  );
}
