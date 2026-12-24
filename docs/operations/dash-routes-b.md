# DASH-ROUTES-b — Operator dashboard shell

> **Status: Approved 2026-12-24 (split batch, step 4).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Requirements: FR-23. Role guard provided by `AUTH-GUARD-b`'s
> `/dashboard/operator/layout.tsx`.

## Scope

Client-only page `client/src/app/dashboard/operator/page.tsx`. No new
dependency, no server changes. Uses existing `listQueue()` from
`client/src/api/appointments.ts` and `getOperatorAnalytics()` from
`client/src/api/analytics.ts`, plus shadcn `Card`/`Badge` and `next/link`.

## Content

- Heading "Operator dashboard" and greeting from `useSession()`.
- Loads `listQueue()` and `getOperatorAnalytics()` together on mount
  (`loading`, `error`, empty states).
- **Today's queue**: appointments whose `date` equals local today, sorted by
  `startTime`, with booking reference, time range, mode, fee, and status badge.
  Empty state includes a link to `/dashboard/operator/slots`.
- **Earnings snapshot** cards from analytics `meta`: `totalRevenue` (৳),
  `totalAppointments`, and `averageRating` (or "New" when unrated).
- Quick actions linking only to existing working routes:
  `/dashboard/operator/slots`, `/dashboard/operator/patients`,
  `/dashboard/operator/analytics`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Operator session on `/dashboard/operator` renders today's queue / empty
   state, analytics cards, and quick actions; hard refresh keeps the session.
3. Non-operator session is redirected by the `AUTH-GUARD-b` layout before this
   page renders.
