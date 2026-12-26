# UI-AUTH-LOGIN — Transparent login form on light green wash

> **Status: Approved 2026-12-25; revised to transparent/light 2026-12-26.**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

`client/src/app/login/page.tsx` — markup/styling only. Sign-in, Google OAuth,
error handling, and `callbackUrl` logic are unchanged.

## Visual rules

Full-viewport `relative isolate` main with `AmbientSurface`; centered
`rounded-xl border border-white/70 bg-white/40 backdrop-blur-md` form with dark
ink text and `shadow-sm` (no opaque dark card). Centered heading and subtitle,
translucent inputs (`border-nirog-primary/20 bg-white/30 text-nirog-ink`),
solid emerald `rounded-md` "Log in" CTA matching the light-page navbar, a
quieter outlined Google button, and a compact switch link.

## Smoke checks

1. `typecheck`, `lint`, `build` pass.
2. `/login` shows the transparent form on the light green wash; all controls
   are legible and functional.
