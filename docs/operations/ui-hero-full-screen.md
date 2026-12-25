# UI-HERO-FULL-SCREEN — Hero photo fills the viewport

> **Status: Approved 2026-12-25 (owner, "make the hero img height to screen").**
> Governing rules: `../../AGENTS.md`. Client-only visual change; no new dependency.

## Scope

`client/src/components/hero.tsx` only.

## Change

- The hero `<section>` becomes `flex min-h-screen items-center` so the
  full-bleed `Image fill` photo and its dark overlay span at least the full
  viewport height, and the headline/search block is vertically centered.
- The content container gains `w-full` so `mx-auto max-w-4xl` stays centered
  inside the flex section.
- On short screens `min-h-screen` grows with the content rather than clipping
  the search form. On `/`, the fixed transparent navbar overlays the top of this
  full-screen hero as designed in `UI-NAVBAR-TRANSPARENT`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. `/` hero photo spans the full viewport height with the headline and search
   bar centered; the transparent navbar remains legible over the photo.
