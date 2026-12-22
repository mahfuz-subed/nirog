# ADMIN-TX-API — Admin transaction audit endpoint

> **Status: Approved 2026-12-22 (Part 2 of the admin/AI batch).**
> Governing rules: `../../AGENTS.md`. Contract: `../api-specification.md`.
> Data model: `../database-design.md` §2.5.

## Scope

Admin payment audit (FR-35): one read-only endpoint in the existing
`server/src/modules/admin/` module, guarded by the router's `attachSession` +
`requireRole("admin")`. No new dependency, no client UI in this operation.

## `GET /api/admin/transactions`

- `401 AUTH_REQUIRED` without a session; `403 ROLE_FORBIDDEN` for patient/operator.
- `200` → `{ "data": [ ... ], "meta": { "count": N, "paidCount": M, "paidTotal": amount } }`,
  newest `createdAt` first.
- Returns every document from `transactions`, enriched with two read-only fields
  from `user` via `$sort` → `$lookup` → `$unwind` (preserving nulls) →
  `$addFields` → `$project: { patient: 0 }`:
  - `patientName` (`user.name`, optional)
  - `patientEmail` (`user.email`, optional)
- `paidCount` and `paidTotal` are computed from the returned rows where
  `paymentStatus === "Paid"` (`paidTotal` in BDT, matching `amount`).
- `paymentStatus` is `"Paid" | "Unpaid" | "Failed" | "Cancelled"`; `gateway` is
  `"stripe"` (sandbox). `_id`, `appointmentId`, and `patientId` serialize as
  24-character hex strings.

Example item (abbreviated):
```json
{
  "_id": "...",
  "appointmentId": "...",
  "bookingReference": "NIR-20261222-A1B2C3",
  "patientId": "...",
  "patientName": "Tanvir Ahmed",
  "patientEmail": "patient@nirog.com",
  "gateway": "stripe",
  "transactionId": "cs_test_...",
  "amount": 800,
  "paymentStatus": "Paid",
  "paidAt": "2026-12-22T08:10:00.000Z",
  "createdAt": "2026-12-22T08:00:00.000Z"
}
```

## Smoke checks

1. `typecheck`, `lint`, `build` pass in `server/`.
2. Unauthenticated → `401`; patient → `403`; operator → `403`; admin → `200`.
3. Response has `{ data, meta }`, newest first, `patientEmail` present without
   the raw `patient` field, and `paidTotal` equals the sum of `Paid` amounts.
