import Link from "next/link";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="border-t border-nirog-mint bg-nirog-bg">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-display text-lg font-bold tracking-tight text-nirog-primary">
            Nirog
          </p>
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
            Connect
          </p>
          <a
            href="https://x.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-small text-nirog-ink/70 transition-colors hover:text-nirog-primary"
          >
            <span aria-hidden="true" className="text-body font-semibold">
              X
            </span>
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
