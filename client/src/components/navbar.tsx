"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/how-it-works", label: "How It Works" },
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
          className="font-display text-xl font-bold tracking-tight text-nirog-primary"
        >
          Nirog
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {links.slice(0, 1).map((link) => (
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
                      href={`/departments#${department.toLowerCase().replace(/\s+/g, "-")}`}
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

          {links.slice(1).map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/doctors"
            aria-label="Search specialists"
            className="rounded-md p-2 text-nirog-primary transition-colors hover:bg-nirog-mint"
          >
            <Search size={18} strokeWidth={1.8} aria-hidden="true" />
          </Link>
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
        </div>

        <details className="md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-nirog-mint px-3 py-2 text-small font-medium text-nirog-primary">
            Menu
          </summary>
          <div className="absolute right-4 top-full mt-2 w-56 rounded-md border border-nirog-mint bg-nirog-bg p-3 shadow-sm">
            <ul className="flex flex-col gap-3">
              {links.map((link) => (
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
            <div className="mt-3 flex gap-2 border-t border-nirog-mint pt-3">
              <Link
                href="/login"
                className="flex-1 rounded-md border border-nirog-primary px-3 py-2 text-center text-small text-nirog-primary"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="flex-1 rounded-md bg-nirog-primary px-3 py-2 text-center text-small text-nirog-bg"
              >
                Register
              </Link>
            </div>
          </div>
        </details>
      </nav>
    </header>
  );
}
