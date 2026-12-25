# UI-AUTH-LOGIN — Dark glass login card

> **Status: Approved 2026-12-25 (owner, "do all together").**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

`client/src/app/login/page.tsx` — markup/styling only. Sign-in, Google OAuth,
error handling, and `callbackUrl` logic are unchanged.

## Visual rules

Full-viewport `relative isolate` main with `AmbientSurface`, centered
`rounded-xl border border-white/12 bg-nirog-surface/70 backdrop-blur-xl`
card. Centered heading and short subtitle, dark translucent inputs
(`border-white/15 bg-white/5 text-white`), solid white `rounded-md` "Log in"
CTA matching the inspiration screenshots, a quieter Google button, and a
compact "New to Nirog? Create an account" switch link. Errors use `text-red-300`
for contrast on the dark surface.

## Smoke checks

1. `typecheck`, `lint`, `build` pass.
2. `/login` shows the dark glass card on the ambient surface; email/password,
   Google button, and register link are legible and functional.
