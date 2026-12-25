# UI-BRAND-ICON — Healthcare brand mark + X SVG logo

> **Status: Approved 2026-12-25 (owner reversed OP-008 and requested strict
> assignment logo match; see `../partial-tasks-todo.md`).**
> Governing rules: `../../AGENTS.md`. No new dependency (`lucide-react` and
> inline SVG only).

## Scope

Client-only visual change to `client/src/components/navbar.tsx` and
`client/src/components/footer.tsx`. No server change, no new dependency.

- Add a `HeartPulse` icon (Lucide, already pinned) inside an emerald rounded
  badge next to the "Nirog" wordmark in both navbar and footer.
- Replace the plain `"X"` text in the footer's social link with the modern X
  SVG logo (`aria-hidden="true"`, `currentColor`), keeping "Follow Nirog" as
  accessible link text pointing to `https://x.com`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Home page renders the brand icon in navbar and footer (SVG present) and the
   X SVG logo in the footer; link still opens `https://x.com`.
