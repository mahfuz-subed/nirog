# UI-AUTH-REGISTER — Transparent registration form on light green wash

> **Status: Approved 2026-12-25; revised to transparent/light 2026-12-26.**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

`client/src/app/register/page.tsx` — markup/styling only. Sign-up, ImgBB avatar
upload, role selection, Google OAuth, error handling, and `callbackUrl` logic
are unchanged.

## Visual rules

Same full-viewport `AmbientSurface` and transparent light form as
`UI-AUTH-LOGIN`: centered heading + subtitle, translucent inputs, optional
photo row with a matching translucent upload button, role radios with
`accent-nirog-primary`, solid emerald `rounded-md` "Create account" CTA,
quieter Google button, and a compact login switch link.

## Smoke checks

1. `typecheck`, `lint`, `build` pass.
2. `/register` shows all fields, photo upload, role choice, CTAs, and helper
   text legibly on the transparent form.
