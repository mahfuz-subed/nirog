# UI-DEPARTMENT-CTA — Shared white CTA on department cards

> **Status: Approved 2026-12-25 (owner).**
> Governing rules: `../../AGENTS.md`. Client-only visual change; no new dependency.

## Scope

`client/src/components/department-card.tsx` only.

## Visual rules

Replace the lime text + `→` link with a white button-style CTA matching
`DoctorCard`'s "Book an Appointment":

- `rounded-md bg-white px-4 py-2.5 text-small font-medium text-nirog-ink`
  with `hover:bg-white/90 transition-colors`.
- `Stethoscope` icon (`lucide-react`, `size-4`) in place of the `→` suffix,
  mirroring the `CalendarDays` icon on the doctor card.
- Stays a `<span>` inside the existing card `<Link>` — no nested anchors; the
  outer card's focus ring and hover behavior are unchanged.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. "Browse by department" on `/` shows the white CTA legibly over the dark
   photo scrim, matching the doctor card's CTA shape and typography.
