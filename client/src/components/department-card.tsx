import Image from "next/image";
import Link from "next/link";
import { Stethoscope } from "lucide-react";

type DepartmentCardProps = {
  name: string;
  href: string;
  focus: string;
  image?: string;
  imageAlt?: string;
  index?: string;
};

export function DepartmentCard({
  name,
  href,
  focus,
  image,
  imageAlt,
  index,
}: DepartmentCardProps) {
  return (
    <Link
      href={href}
      className="group relative flex min-h-80 flex-col justify-end overflow-hidden rounded-lg border border-nirog-mint bg-nirog-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nirog-primary"
    >
      {image ? (
        <Image
          src={image}
          alt={imageAlt ?? name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-start justify-end p-6"
          aria-hidden="true"
        >
          <span className="flex size-14 items-center justify-center rounded-xl bg-white/10 text-nirog-lime/80">
            <Stethoscope className="size-7" strokeWidth={1.5} />
          </span>
        </div>
      )}
      <div
        className="absolute inset-0 bg-gradient-to-t from-nirog-ink/85 via-nirog-ink/30 to-transparent"
        aria-hidden="true"
      />
      <div className="relative p-6 text-white">
        {index && (
          <span className="text-caption font-medium tracking-widest text-nirog-lime">
            {index}
          </span>
        )}
        <h3 className="mt-1 font-display text-title font-semibold">{name}</h3>
        <p className="mt-1 text-small text-white/85">{focus}</p>
        <span className="mt-4 inline-flex w-fit items-center justify-center gap-2 rounded-md bg-white px-4 py-2.5 text-small font-medium text-nirog-ink transition-colors group-hover:bg-white/90">
          <Stethoscope className="size-4" strokeWidth={1.8} aria-hidden="true" />
          View specialists
        </span>
      </div>
    </Link>
  );
}
