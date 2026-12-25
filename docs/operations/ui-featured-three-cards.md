# UI-FEATURED-THREE-CARDS — Three featured specialists per row

> **Status: Approved 2026-12-25 (owner).**
> Governing rules: `../../AGENTS.md`. Client-only visual change; no new dependency.

## Scope

`client/src/components/featured-doctors.tsx` only. The `/doctors` grid already
uses `lg:grid-cols-3` and is unchanged.

## Change

- Fetch `pageSize: 3` (was 4) from `searchDoctors({ sort: "rating_desc" })` so
  exactly three specialists are requested.
- Use `md:grid-cols-3` (was `lg:grid-cols-4`) on the card grid so three cards
  share one row from 768px up; `sm:grid-cols-2` and the single-column mobile
  layout stay the same.

This gives three wider portrait cards in one row on desktop, matching the
`/doctors` grid and showing the same card at a calmer scale.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Home page shows 3 featured doctor cards in one row at desktop width, with
   equal heights and no orphan fourth card.
