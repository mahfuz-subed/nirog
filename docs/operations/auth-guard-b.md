# AUTH-GUARD-b — Apply guard to dashboard routes

> **Status: Approved 2026-12-24 (split batch, step 2).**
> Governing rules: `../../AGENTS.md`. Guard hook: `../operations/auth-guard-a.md`.

## Scope

Client-only protection for every route under `/dashboard/patient/*`,
`/dashboard/operator/*`, and `/dashboard/admin/*` using three role-segment
layouts. No new dependency, no server changes, no new pages.

## Files

- `client/src/app/dashboard/patient/layout.tsx` → `useAuthGuard(["patient"])`
- `client/src/app/dashboard/operator/layout.tsx` → `useAuthGuard(["operator"])`
- `client/src/app/dashboard/admin/layout.tsx` → `useAuthGuard(["admin"])`

Each is a `"use client"` layout accepting `{ children }: { children: React.ReactNode }`
(Next.js 16 layout convention), calling `useAuthGuard` and rendering:
- a simple loading `<main>` while `isPending` (session resolving on hard refresh),
- `null` while redirecting (`!isAllowed`),
- `{children}` when allowed.

Guarding at the role-segment layout level covers all existing dashboard pages
and the upcoming `DASH-ROUTES-a/b/c` shells automatically. Server-side
`401`/`403` guards on `/api/*` remain the real access control
(`AGENTS.md` §5); this hook only controls client navigation.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Logged-out hard refresh of `/dashboard/admin/users` → `/login?callbackUrl=…`.
3. Patient session visiting `/dashboard/admin/users` → `/dashboard/patient`.
4. Admin session visiting `/dashboard/admin/users` → page renders normally.
5. Correct-role hard refresh of a dashboard page keeps the auth state (no
   404/504, no login flash).
