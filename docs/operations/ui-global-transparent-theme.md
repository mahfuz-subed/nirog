# UI-GLOBAL-TRANSPARENT-THEME — Site-wide light green wash + transparent surfaces

> **Status: Approved 2026-12-26 (owner, "go do all at once").**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

- `client/src/components/footer.tsx` — dedicated prominent "Company & support"
  column for About Us / Contact & support ticket plus emergency line; Quick
  navigation now holds core journeys; footer itself becomes translucent.
- `client/src/app/layout.tsx` — mount `AmbientSurface` once for all routes;
  remove duplicate instances from `/login`, `/register`, `/ai-assistant`.
- `client/src/app/globals.css` — soften `--card`, `--popover`, `--secondary`,
  `--muted`, `--accent`, `--border`, `--input` to translucent values.
- `client/src/components/ui/card.tsx` — add `backdrop-blur-sm` so translucent
  cards frost what scrolls behind them.
- Solid `bg-white` / `bg-nirog-bg` blocks in `hero.tsx`, `doctor-filters.tsx`,
  `department-card` CTAs, `slot-form.tsx`, `navbar.tsx` panels, `about`,
  `doctors/[id]`, and `dashboard/operator/patients` become `bg-white/40` …
  `bg-white/80` with `backdrop-blur`.

## Principles

Owner-approved emerald/lime palette and Manrope/Public Sans unchanged; no dark
theme, no second background image, no new dependency. The soft fixed green wash
is the single bold element; every surface around it stays quiet and legible.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Home, `/doctors`, `/departments`, `/about`, `/contact`, auth, AI assistant,
   and representative dashboards show the same fixed light green wash with
   translucent cards and readable dark ink.
3. Footer About Us / Contact links stand out; navbar dropdowns and the hero
   search form remain legible.
