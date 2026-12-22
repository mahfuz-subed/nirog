# Database Design — Nirog (v1)

> **Status: Created by OP-002 (2026-12-17).** Governing rules: `../AGENTS.md`.
> Decisions: ADR-001…ADR-004, `PRD.md`, `project-scope.md`.
> This is the source of truth for collections, fields, indexes, and invariants.
> MongoDB Atlas; native `mongodb` driver with typed document interfaces;
> `express-validator` at the HTTP boundary (ADR-002, Accepted).

## 1. Collection overview

| Collection | Owner | Purpose |
| --- | --- | --- |
| `user` | BetterAuth (with our added fields) | Identity, role, verification/suspension state, profile basics. |
| `session`, `account`, `verification` | BetterAuth | Library-managed auth tables; never written by our feature services. |
| `doctor` | Our code | Specialist profile, searchable catalog, licence documents. |
| `slot` | Our code | Operator availability with collision prevention. |
| `appointment` | Our code | Booking, status, symptoms, prescription, feedback. |
| `transaction` | Our code | Payment records for both possible gateways. |
| `departments` | Our code | Platform categories/departments. |

BetterAuth collection names and its internal fields are fixed by the library.
Our fields on `user` are declared through BetterAuth `additionalFields`; the
exact field names are confirmed in the auth operation (OD-05).

## 2. Document shapes

Types below are TypeScript-style; `_id` is an `ObjectId`. It **is** returned in
API responses as a 24-character hex string (owner decision 2026-12-19); do not
strip or rename it. All dates on the wire are ISO-8601 UTC strings.

### 2.1 `user` (our added fields)
| Field | Type | Notes |
| --- | --- | --- |
| `role` | `"patient" \| "operator" \| "admin"` | Chosen at signup (patient/operator only); admin assigned. ADR-004. |
| `isVerified` | `boolean` | Operator only; false until admin approves. |
| `isSuspended` | `boolean` | Admin toggle; suspends login/booking. |
| `phone` | `string` | Profile update (FR-21). |
| `bio` | `string` | Profile update (FR-21). |
| `image` | `string` | Avatar URL (ImgBB) — BetterAuth already has an `image` field. |

### 2.2 `doctor`
| Field | Type | Notes |
| --- | --- | --- |
| `userId` | `ObjectId` | Ref `user._id`; one doctor profile per operator. |
| `name` | `string` | Denormalized from the active session for display. |
| `department` | `string` | Slug matching `department.slug`. |
| `location` | `string` | City for location filtering (FR-14); normalized to lowercase on save so prefix matching works. |
| `clinicAffiliation` | `string` | Source for the value injected into slots (BR-04). |
| `bio` | `string` (optional) | Professional profile text. |
| `fee` | `number` | Consultation fee; source of truth for pricing (BR-10). |
| `rating` | `number` (optional) | Denormalized display cache from feedback; absent until first rating. Challenge 1 averages `appointment.feedbackScore` directly. In `{ rating: -1 }` sort, missing/null sorts **after** numbers (BSON order), so unrated doctors appear last. |
| `qualification` | `string` | e.g. `MBBS, MD (Cardiology)`. |
| `registrationNumber` | `string` | Medical council registration; required on invoices/receipts. |
| `profileImage` | `string` (optional) | URL; falls back to initials in the UI. |
| `licenseDocumentUrl` | `string` (optional) | Submitted certificate for admin review (FR-30); may be empty until uploaded. |
| `isVerified` | `boolean` | Denormalized from `user` for fast public queries — see OD-01. |
| `isSuspended` | `boolean` | Denormalized from `user` — see OD-01. |
| `createdAt`, `updatedAt` | `Date` | UTC audit timestamps. |

### 2.3 `slot`
| Field | Type | Notes |
| --- | --- | --- |
| `doctorId` | `ObjectId` | Ref `doctor._id`. |
| `doctorName` | `string` | Injected from session — never from request body (BR-04). |
| `clinicAffiliation` | `string` | Injected from session (BR-04). |
| `date` | `string` | Calendar date `YYYY-MM-DD`; never a UTC instant. |
| `startTime`, `endTime` | `string` | Local wall-clock `HH:mm` with Asia/Dhaka metadata. |
| `fee` | `number` | Copied from doctor at creation; used by booking. |
| `mode` | `"In-Person" \| "Online"` | FR-24. |
| `createdAt`, `updatedAt` | `Date` | UTC. |

### 2.4 `appointment`
| Field | Type | Notes |
| --- | --- | --- |
| `bookingReference` | `string` | Human-readable, unique; format proposed in OD-04. |
| `patientId` | `ObjectId` | Ref `user._id`; ownership checks (BR-05). |
| `doctorId` | `ObjectId` | Ref `doctor._id`. |
| `slotId` | `ObjectId` | Ref `slot._id`. |
| `doctorName`, `date`, `startTime`, `endTime`, `fee`, `mode` | mixed | Copied from the slot at booking; immutable snapshot. |
| `status` | `string` | Proposed five states — see OD-02. |
| `paymentStatus` | `"Unpaid" \| "Paid"` | Set by verified payment (FR-38, BR-07). |
| `symptoms`, `medicalHistory` | `string` | Patient symptom log for the operator queue (FR-26). |
| `attendance` | `boolean` | Operator marks attendance (FR-26). |
| `prescription` | `string` | Digital prescription text (FR-28). |
| `consultationNoteUrl` | `string` | Attached downloadable note (FR-28). |
| `feedbackScore` | `number` | 1–5; feeds average rating in Challenge 1. |
| `createdAt`, `updatedAt` | `Date` | UTC. |

### 2.5 `transaction`
| Field | Type | Notes |
| --- | --- | --- |
| `appointmentId` | `ObjectId` | Ref `appointment._id`. |
| `bookingReference` | `string` | Mirrors appointment reference for audit (FR-34). |
| `patientId` | `ObjectId` | Ref `user._id`. |
| `gateway` | `"stripe"` | Owner decision 2026-12-21; field kept for audit clarity. |
| `transactionId` | `string` | Gateway-provided ID; unique per gateway. |
| `amount` | `number` | Paid amount (OD-03 for unit/rounding). |
| `paymentStatus` | `"Paid" \| "Unpaid" \| "Failed" \| "Cancelled"` | FR-38. |
| `paidAt` | `Date` | UTC; null until paid. |
| `createdAt` | `Date` | UTC. |

### 2.6 `departments`
| Field | Type | Notes |
| --- | --- | --- |
| `name` | `string` | e.g. `Cardiology`. |
| `slug` | `string` | Unique, lowercase; used by `doctor.department`. Immutable after create. |
| `description` | `string` | Real clinical text — no Lorem Ipsum. |
| `icon` | `string` | Lucide icon name. |
| `isActive` | `boolean` | Admin toggle; deactivate instead of deleting. |
| `createdAt` | `Date` | UTC. |
| `updatedAt` | `Date` | UTC. |

## 3. Indexes and invariants

| Collection | Index | Type | Enforces |
| --- | --- | --- | --- |
| `user` | `{ email: 1 }` | unique | BetterAuth identity (library-managed). |
| `doctor` | `{ userId: 1 }` | unique | One profile per operator. |
| `doctor` | `{ isVerified: 1, isSuspended: 1, department: 1, location: 1, fee: 1 }` | normal | Challenge 4 compound search; range field `fee` last. |
| `slot` | `{ doctorId: 1, date: 1, startTime: 1 }` | **unique** | BR-03 — no two slots at the same time for one doctor. |
| `appointment` | `{ doctorId: 1, date: 1, startTime: 1 }` partial filter `{ status: "Confirmed" }` | **unique** | Challenge 2 / FR-44 — no double-booking. |
| `appointment` | `{ bookingReference: 1 }` | unique | Stable reference lookup. |
| `appointment` | `{ patientId: 1, createdAt: -1 }` | normal | Patient's appointments, newest first. |
| `transaction` | `{ gateway: 1, transactionId: 1 }` | unique | Duplicate callback protection. |
| `transaction` | `{ bookingReference: 1 }` | normal | Payment history / audit. |
| `departments` | `{ slug: 1 }` | unique | Stable category links. |

The partial unique index on `appointment` is the index referenced by
`../AGENTS.md` §3.7. The unconditional unique index on `slot` is separate and
covers slot *creation*, while the partial one covers *booking*.

Duplicate key errors are mapped to `409` with a clean error code — never a raw
Mongo error (NFR-08).

## 4. Date and time model

- `date` is a **calendar date string** `YYYY-MM-DD`; it is never converted to a
  UTC instant, so a slot cannot shift by a day.
- `startTime` / `endTime` are local wall-clock `HH:mm` strings with explicit
  Asia/Dhaka (UTC+06:00) metadata in the API contract.
- Audit fields (`createdAt`, `updatedAt`, `paidAt`) are UTC instants and are
  never used to derive a schedule date.
- The exact wire format and any date library are fixed with the install
  operation (UD-06); no new date dependency is added before approval.

## 5. Aggregation shape — Challenge 1

`GET /api/analytics/operator` (FR-42), scoped to the session's doctor id:

```js
[
  { $match: {
      doctorId: actorDoctorId,
      status: { $in: ["Confirmed", "Completed"] }
  } },
  { $group: {
      _id: { doctorId: "$doctorId", month: { $substr: ["$date", 0, 7] } },
      totalRevenue:    { $sum: "$fee" },
      appointmentCount:{ $sum: 1 },
      averageRating:   { $avg: "$feedbackScore" }
  } },
  { $project: {
      _id: 0,
      doctorId: "$_id.doctorId",
      month: "$_id.month",
      totalRevenue: 1,
      appointmentCount: 1,
      averageRating: 1
  } }
]
```

`$avg` ignores missing/null `feedbackScore`, so unrated appointments do not
distort the average. Admin analytics reuse the same stages with a broader
`$match`. Response envelope follows `../AGENTS.md` §3.6.

## 6. Query and validation rules

- All reads/writes go through the feature `model`/`service` layer; no DB calls in
  controllers or components.
- Use explicit field allow-lists on insert/update. Never spread a request object
  into a filter or update document.
- Doctor search (Challenge 4) is a `find()` with a compound filter, `sort()`,
  `.skip()`, and `.limit()` — not an in-memory filter.
- Boundary validation with `express-validator`; domain rules in services.
- `_id` is exposed in responses as a hex string; reference fields (`userId`,
  `doctorId`, `slotId`, `patientId`) are likewise serialized as hex strings.
  Do not rename `_id` to `id`.

## 7. ER diagram (simplified)

```
user ──< doctor ──< slot ──< appointment ──< transaction
  │                                │
  └────────────────────────────────┘   (patientId, doctorId)
department ──< doctor   (department.slug = doctor.department)
```

BetterAuth owns `session`, `account`, `verification` linked to `user`.

## 8. Resolved design decisions

| ID | Decision |
| --- | --- |
| D-01 | Native MongoDB driver + typed interfaces + `express-validator` (ADR-002). |
| D-02 | Calendar dates and local times as strings; UTC only for audit. |
| D-03 | `doctorName`, `clinicAffiliation`, and slot snapshot copied into slot/appointment from the session/slot, not from client input. |
| D-04 | Feedback, prescription, and consultation note are embedded in `appointment`; no separate collections in v1. |
| D-05 | Verification state is owned by `user` (ADR-004) and denormalized to `doctor` for search — see OD-01. |

## 9. Open design decisions (ask before implementing)

| ID | Item |
| --- | --- |
| OD-01 | Denormalized `isVerified`/`isSuspended` on `doctor` is implemented; S-13's admin service is the only writer and syncs `user.isVerified`. **Owner confirmation still pending.** |
| OD-02 | Exact `appointment.status` set: PRD badges list four (Pending/Confirmed/Completed/Cancelled), operator flow mentions In-Progress (five states). |
| OD-03 | Money unit and rounding (integer taka vs paisa) before the payment operation. |
| OD-04 | Booking reference format — proposed `CS-YYYYMMDD-XXXXXX` with unique index + bounded retry. |
| OD-05 | Confirm BetterAuth's exact field names on `user` during the auth operation (mount point is fixed by ADR-003). |

No collection is created and no index is applied until the data operation is
approved.
