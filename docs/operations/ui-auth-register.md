# UI-AUTH-REGISTER — Dark glass registration card

> **Status: Approved 2026-12-25 (owner, "do all together").**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

`client/src/app/register/page.tsx` — markup/styling only. Sign-up, ImgBB avatar
upload, role selection, Google OAuth, error handling, and `callbackUrl` logic
are unchanged.

## Visual rules

Same full-viewport `AmbientSurface` and dark glass card as `UI-AUTH-LOGIN`:
centered heading + subtitle, dark translucent inputs, optional photo row with
a matching translucent upload button (avatar preview stays), role radios with
`accent-nirog-lime`, solid white `rounded-md` "Create account" CTA, quieter
Google button, and a compact login switch link.

## Smoke checks

1. `typecheck`, `lint`, `build` pass.
2. `/register` shows all fields, photo upload, role choice, CTAs, and helper
   text legibly on the dark glass card.
