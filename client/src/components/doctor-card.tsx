import Image from "next/image";
import Link from "next/link";
import type { DoctorSummary } from "@/api/doctors";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function DoctorCard({ doctor }: { doctor: DoctorSummary }) {
  return (
    <Link href={`/doctors/${doctor._id}`} className="block min-h-56">
      <Card className="flex h-full min-h-56 flex-col border-nirog-mint">
        <CardContent className="flex flex-1 flex-col justify-between p-5">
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
            <Badge variant="secondary">{doctor.department}</Badge>
            <Badge variant="secondary">{doctor.location}</Badge>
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
        </CardContent>
      </Card>
    </Link>
  );
}
