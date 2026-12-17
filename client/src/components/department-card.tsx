import Link from "next/link";
import type { LucideIcon } from "lucide-react";

type DepartmentCardProps = {
  name: string;
  href: string;
  icon: LucideIcon;
};

export function DepartmentCard({ name, href, icon: Icon }: DepartmentCardProps) {
  return (
    <Link
      href={href}
      className="flex min-h-40 flex-col justify-between rounded-lg border border-nirog-mint bg-nirog-bg p-5 transition-colors hover:border-nirog-primary hover:bg-nirog-mint/40"
    >
      <Icon
        size={28}
        strokeWidth={1.5}
        className="text-nirog-primary"
        aria-hidden="true"
      />
      <span className="font-display text-title font-semibold text-nirog-ink">
        {name}
      </span>
    </Link>
  );
}
