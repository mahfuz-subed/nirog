# UI-AUTH-SURFACE — Fixed Nirog ambient surface + transparent navbar wiring

> **Status: Approved 2026-12-25 (owner, "do all together").**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

- New `client/src/components/ambient-surface.tsx` — reusable fixed background
  for dark-surface pages.
- `client/src/components/navbar.tsx` — extend the existing transparent-header
  mode to `/login`, `/register`, and `/ai-assistant` so no light strip appears
  above the ambient surface.

## Visual rules

- `AmbientSurface`: `fixed inset-0 -z-10` inside a `relative isolate` page
  wrapper, base `bg-nirog-dark`, with two soft radial light blooms using
  `bg-nirog-primary/25` and `bg-nirog-lime/15` plus large `blur-*`. No external
  image, no new gradient library, no motion.
- Navbar on those three routes becomes `fixed`, transparent with white text at
  the top, and switches to `bg-nirog-dark/75 backdrop-blur-md` with white text
  after scrolling 40px. Home and light pages keep their existing behavior.

## Smoke checks

1. No light strip above the ambient background on `/login`, `/register`,
   `/ai-assistant`; navbar links remain legible at top and after scroll.
2. Home and light pages still use the previous navbar contrast rules.
