# AUTH-SUSPENSION-GUARD — Enforce suspension on all protected routes

> **Status: Approved 2026-12-26 (owner, "while suspended as a doctor i can still
> create slot and stuff"; also applies to suspended patients).**
> Governing rules: `../../AGENTS.md`. Server-only change; no new dependency.

## Problem

`server/src/middlewares/require-role.ts` checked only `user.role`, so a
suspended operator still passed `requireRole("operator")` and could create,
edit, or delete slots and use other protected endpoints. Suspended patients
were likewise only blocked in the UI, not in the API.
`setUserSuspended` updated `user.isSuspended` but not `doctors.isSuspended`, so
a suspended doctor remained visible in public doctor search and AI suggestions.

## Scope

- `server/src/middlewares/require-role.ts`
- `server/src/modules/admin/admin.service.ts`

## Change

- `requireRole` rejects any session whose `user.isSuspended === true` with
  `403 ACCOUNT_SUSPENDED` ("Your account has been suspended") **before** the
  role check. This covers patients, operators, and admins on every guarded
  router: `/api/slots`, `/api/appointments`, `/api/admin/*`, `/api/profile`,
  `/api/doctors/me`, `/api/ai/chat`, `/api/payments/history`.
- `setUserSuspended` syncs `doctorCollection.updateOne({ userId: targetId },
  { $set: { isSuspended } })` so public search and AI specialist queries
  (which filter `isSuspended: false`) immediately exclude the suspended doctor.

## Smoke checks

1. Server `typecheck`, `lint`, `build` pass.
2. Suspend a doctor via admin endpoint → doctor `POST /api/slots` returns
   `403 ACCOUNT_SUSPENDED`, and public `GET /api/doctors` excludes them.
3. Suspend a patient via admin endpoint → patient `POST /api/appointments`
   and `POST /api/ai/chat` return `403 ACCOUNT_SUSPENDED`.
4. Reactivate both and restore original state → protected actions work again.
