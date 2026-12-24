# DASH-ROUTES-a — Patient dashboard shell

> **Status: Approved 2026-12-24 (split batch, step 3).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Requirements: FR-18. Role guard provided by `AUTH-GUARD-b`'s
> `/dashboard/patient/layout.tsx`.

## Scope

Client-only page `client/src/app/dashboard/patient/page.tsx`. No new dependency,
no server changes. Uses existing `listAppointments()` from
`client/src/api/appointments.ts`, shadcn `Card`/`Badge`/`Button`, and
`next/link`.

## Content

- Heading "Patient dashboard" and short intro.
- Loads patient's own appointments on mount (`loading`, `error`, empty states).
- **Next appointment** card: earliest upcoming appointment (status
  `Pending`/`Confirmed`/`In-Progress` with `date >=` local today, sorted by
  `date` then `startTime`), showing doctor name, date/time, fee, mode, and
  status badge. If none, shows "No upcoming appointments" with a link to
  `/doctors`.
- Summary numbers: total appointments, awaiting payment (`Pending` + `Unpaid`),
  completed.
- Quick actions linking only to existing working routes: `/doctors`,
  `/dashboard/patient/appointments`, `/dashboard/patient/payments`,
  `/ai-assistant`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Patient session on `/dashboard/patient` renders next appointment / empty
   state and quick actions; hard refresh keeps the session.
3. Non-patient session is redirected by the `AUTH-GUARD-b` layout before this
   page renders.
