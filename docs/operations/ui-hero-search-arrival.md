# UI-HERO-SEARCH-ARRIVAL — Search bar settles into place on hero load

> **Status: Approved 2026-12-26 (owner, "like coming to place from somewhere").**
> Governing rules: `../../AGENTS.md`. No new dependency; uses pinned `motion`.

## Scope

`client/src/components/hero.tsx` only. Inputs, query parameters, and the rest
of the hero entrance are unchanged.

## Change

`motion.form` gets its own entrance instead of sharing the headline's fade-up:

- `initial: { opacity: 0, y: 36, scale: 0.96 }`
- `animate: { opacity: 1, y: 0, scale: 1 }`
- `transition: { duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }`

The short delay lets the headline land first, then the search bar slides up and
settles into place as the single focal move of the hero's one orchestrated
moment. `useReducedMotion()` still disables all motion for users who prefer it.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. On `/` load the search bar animates in after the headline and ends at
   `opacity: 1`, `y: 0`, `scale: 1`; no looping animation.
3. With reduced motion enabled, no entrance transform is applied.
