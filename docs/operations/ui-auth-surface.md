# UI-AUTH-SURFACE — Fixed light Nirog ambient surface

> **Status: Approved 2026-12-25; revised to light theme 2026-12-26 (owner).**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

- `client/src/components/ambient-surface.tsx` — reusable fixed background for
  auth and AI chat pages.
- `client/src/components/navbar.tsx` — keeps the normal light-page navbar on
  those routes (dark ink links, emerald Register, light frost on scroll).

## Visual rules

- `AmbientSurface`: `fixed inset-0 -z-10` inside a `relative isolate` page
  wrapper. Base is the owner-approved light `--color-nirog-bg` (`#F5FAF6`)
  with two soft green blooms (`bg-nirog-primary/10` and `bg-nirog-lime/20`,
  large `blur-*`). No dark background, no external image, no motion.
- A dark-glass variant was tried and reverted on 2026-12-26 because it changed
  the whole website's theme. Forms sit transparently on this light wash instead.

## Smoke checks

1. `/login`, `/register`, `/ai-assistant` show the light green wash with the
   standard light navbar and no dark strip or dark card.
2. Home, `/doctors`, and dashboards are visually unchanged.
