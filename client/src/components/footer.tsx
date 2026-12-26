import Link from "next/link";
import { HeartPulse } from "lucide-react";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
];

export function Footer() {
  return (
    <footer className="border-t border-nirog-mint bg-nirog-bg/70 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-nirog-primary text-white">
              <HeartPulse className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-nirog-primary">
              Nirog
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-small leading-relaxed text-nirog-ink/70">
            Nirog provides informational guidance only. AI recommendations are
            not a substitute for professional medical advice, diagnosis, or
            treatment.
          </p>
        </div>

        <div>
          <p className="font-display text-title font-semibold text-nirog-ink">
            Quick navigation
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-small text-nirog-ink/70 transition-colors hover:text-nirog-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-display text-title font-semibold text-nirog-ink">
            Company &amp; support
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            <li>
              <Link
                href="/about"
                className="text-small font-medium text-nirog-primary underline-offset-4 transition-colors hover:underline"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-small font-medium text-nirog-primary underline-offset-4 transition-colors hover:underline"
              >
                Contact &amp; support ticket
              </Link>
            </li>
            <li className="text-caption text-status-cancelled">
              Emergency: 999
            </li>
          </ul>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-small text-nirog-ink/70 transition-colors hover:text-nirog-primary"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Follow Nirog
          </a>
        </div>
      </div>

      <div className="border-t border-nirog-mint">
        <p className="mx-auto max-w-7xl px-4 py-5 text-caption text-nirog-ink/60 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Nirog. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
