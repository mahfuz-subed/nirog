"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/api/auth";
import { useSession } from "@/api/session";
import { Badge } from "@/components/ui/badge";
import { HeartPulse } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
];

const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isPending } = useSession();
  const visibleLinks =
    role === "operator" || role === "admin"
      ? links.filter((link) => link.href !== "/ai-assistant")
      : links;

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      toast.success("You have been logged out");
      router.push("/");
    } catch {
      toast.error("Unable to log out");
    }
  };

  const roleLabel =
    role === "operator" ? "Doctor" : role === "admin" ? "Admin" : "Patient";
  const dashboardPath =
    role === "operator"
      ? "/dashboard/operator"
      : role === "admin"
        ? "/dashboard/admin"
        : "/dashboard/patient";
  const listPath =
    role === "operator"
      ? "/dashboard/operator/patients"
      : "/dashboard/patient/appointments";

  const linkClass = (href: string) =>
    `border-b-2 pb-1 text-small transition-colors ${
      pathname === href
        ? "border-nirog-primary font-medium text-nirog-primary"
        : "border-transparent text-nirog-ink/80 hover:text-nirog-primary"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-nirog-mint bg-nirog-bg/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-nirog-primary"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-nirog-primary text-white">
            <HeartPulse className="size-5" aria-hidden="true" />
          </span>
          Nirog
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {visibleLinks.slice(0, 1).map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            </li>
          ))}

          <li className="group relative">
            <Link
              href="/departments"
              className={linkClass("/departments")}
              aria-haspopup="true"
            >
              Clinics &amp; Departments
            </Link>
            <div className="invisible absolute left-0 top-full z-50 w-80 rounded-md border border-nirog-mint bg-nirog-bg p-4 opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <p className="font-display text-title font-semibold text-nirog-ink">
                Browse by department
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {departments.map((department) => (
                  <li key={department}>
                    <Link
                      href={`/doctors?department=${department.toLowerCase().replace(/\s+/g, "-")}`}
                      className="block rounded-md px-2 py-2 text-small text-nirog-ink/70 transition-colors hover:bg-nirog-mint hover:text-nirog-primary"
                    >
                      {department}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/departments"
                className="mt-3 block border-t border-nirog-mint pt-3 text-small font-medium text-nirog-primary"
              >
                View all departments
              </Link>
            </div>
          </li>

          {visibleLinks.slice(1).map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span className="text-small text-nirog-ink/50">…</span>
          ) : user ? (
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border border-nirog-mint px-3 py-2">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={`${user.name ?? "User"} avatar`}
                    width={32}
                    height={32}
                    unoptimized
                    className="size-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-full bg-nirog-primary text-small font-semibold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="text-small text-nirog-ink">{user.name}</span>
                <span className="rounded-full bg-nirog-mint px-2 py-0.5 text-caption font-medium text-nirog-primary">
                  {roleLabel}
                </span>
              </summary>
              <div className="absolute right-0 top-full mt-2 w-56 rounded-md border border-nirog-mint bg-nirog-bg p-2 shadow-lg">
                <ul className="flex flex-col">
                  <li>
                    <Link
                      href={dashboardPath}
                      className="block rounded-md px-3 py-2 text-small text-nirog-ink hover:bg-nirog-mint"
                    >
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={listPath}
                      className="block rounded-md px-3 py-2 text-small text-nirog-ink hover:bg-nirog-mint"
                    >
                      {role === "operator" ? "Schedule Queue" : "My Appointments"}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/profile"
                      className="block rounded-md px-3 py-2 text-small text-nirog-ink hover:bg-nirog-mint"
                    >
                      Profile Settings
                    </Link>
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 block w-full rounded-md border-t border-nirog-mint px-3 py-2 text-left text-small text-status-cancelled"
                >
                  Logout
                </button>
              </div>
            </details>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md border border-nirog-primary px-4 py-2 text-small font-medium text-nirog-primary transition-colors hover:bg-nirog-mint"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-nirog-primary px-4 py-2 text-small font-medium text-nirog-bg transition-colors hover:bg-nirog-forest"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <details className="md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-nirog-mint px-3 py-2 text-small font-medium text-nirog-primary">
            Menu
          </summary>
          <div className="absolute right-4 top-full mt-2 w-56 rounded-md border border-nirog-mint bg-nirog-bg p-3 shadow-sm">
            <ul className="flex flex-col gap-3">
              {visibleLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-small text-nirog-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/departments" className="text-small text-nirog-ink">
                  Clinics &amp; Departments
                </Link>
              </li>
            </ul>
            <div className="mt-3 border-t border-nirog-mint pt-3">
              {isPending ? (
                <p className="text-small text-nirog-ink/50">…</p>
              ) : user ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-nirog-primary text-small font-semibold text-white">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-small text-nirog-ink">{user.name}</span>
                    <Badge variant="secondary">{roleLabel}</Badge>
                  </div>
                  <ul className="mt-3 flex flex-col gap-2">
                    <li>
                      <Link href={dashboardPath} className="text-small text-nirog-ink">
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link href={listPath} className="text-small text-nirog-ink">
                        {role === "operator" ? "Schedule Queue" : "My Appointments"}
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/profile"
                        className="text-small text-nirog-ink"
                      >
                        Profile Settings
                      </Link>
                    </li>
                  </ul>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="mt-3 w-full text-status-cancelled"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    className={buttonVariants({ variant: "outline", className: "flex-1" })}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className={buttonVariants({ className: "flex-1" })}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </details>
      </nav>
    </header>
  );
}
