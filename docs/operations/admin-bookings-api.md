# ADMIN-BOOKINGS-API — Admin all-bookings endpoint

> **Status: Approved 2026-12-22 (Part 1 of the admin/AI batch).**
> Governing rules: `../../AGENTS.md`. Contract: `../api-specification.md`.
> Data model: `../database-design.md`.

## Scope

Admin booking oversight (FR-34): one read-only endpoint in the existing
`server/src/modules/admin/` module, guarded by the router's `attachSession` +
`requireRole("admin")`. No new dependency, no client UI in this operation.

## `GET /api/admin/bookings`

- `401 AUTH_REQUIRED` without a session; `403 ROLE_FORBIDDEN` for patient/operator.
- `200` → `{ "data": [ ... ], "meta": { "count": N } }`, newest `createdAt` first.
- Returns every appointment document from `appointments`, enriched with two
  read-only fields from the `user` collection via `$sort` → `$lookup` →
  `$unwind` (preserving nulls) → `$addFields` → `$project: { patient: 0 }`:
  - `patientName` (`user.name`, optional)
  - `patientEmail` (`user.email`, optional)
- The full user document is never returned; the `patient` lookup field is
  projected away. `_id`, `patientId`, `doctorId`, and `slotId` serialize as
  24-character hex strings.

Example item (abbreviated):
```json
{
  "_id": "...",
  "bookingReference": "NIR-20261222-A1B2C3",
  "patientId": "...",
  "patientName": "Tanvir Ahmed",
  "patientEmail": "patient@nirog.com",
  "doctorId": "...",
  "doctorName": "Dr. Ayesha Rahman",
  "date": "2026-12-25",
  "startTime": "10:00",
  "endTime": "10:30",
  "fee": 800,
  "mode": "In-Person",
  "status": "Confirmed",
  "paymentStatus": "Paid",
  "createdAt": "2026-12-22T08:00:00.000Z"
}
```

## Smoke checks

1. `typecheck`, `lint`, `build` pass in `server/`.
2. Unauthenticated → `401`; patient → `403`; operator → `403`; admin → `200`.
3. Response has `{ data, meta.count }`, newest booking first, and includes
   `patientName`/`patientEmail` without the raw `patient` field.
