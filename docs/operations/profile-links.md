# PROFILE-LINKS — Navbar Profile Settings links

> **Status: Approved 2026-12-24 (orphan follow-up from PROFILE-PAGE-a/b).**
> Governing rules: `../../AGENTS.md`. Registered in `../ai-handoff.md` §6c.

## Scope

One client component (`client/src/components/navbar.tsx`). No new dependency,
no server changes. Both desktop and mobile "Profile Settings" links change from
`${dashboardPath}/profile` (404) to the canonical `/profile` page.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Signed-in navbar desktop and mobile links both have `href="/profile"` and
   open `/profile` (no 404).
