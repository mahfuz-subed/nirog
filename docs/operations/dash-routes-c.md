# DASH-ROUTES-c — Admin dashboard shell

> **Status: Approved 2026-12-24 (split batch, step 5).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Requirements: FR-33. Role guard provided by `AUTH-GUARD-b`'s
> `/dashboard/admin/layout.tsx`.

## Scope

Client-only page `client/src/app/dashboard/admin/page.tsx`. No new dependency,
no server changes. Uses existing `getAdminAnalytics()` from
`client/src/api/analytics.ts` and `listPendingDoctors()` from
`client/src/api/admin.ts`, plus shadcn `Card`/`Button` and `next/link`.

## Content

- Heading "Admin dashboard" and short intro.
- Loads `getAdminAnalytics()` and `listPendingDoctors()` together on mount
  (`loading`, `error` states).
- Overview metric cards: total users, platform revenue (৳), active
  appointments, pending doctor verifications.
- Quick actions linking only to existing working routes:
  `/dashboard/admin/doctors`, `/dashboard/admin/users`,
  `/dashboard/admin/departments`, `/dashboard/admin/bookings`,
  `/dashboard/admin/transactions`, `/dashboard/admin/analytics`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Admin session on `/dashboard/admin` renders all four metric cards and quick
   actions; hard refresh keeps the session.
3. Non-admin session is redirected by the `AUTH-GUARD-b` layout before this
   page renders.
