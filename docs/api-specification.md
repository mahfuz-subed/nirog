# API Specification — Nirog (v1)

> **Status: Created by DOC-01 (2026-12-19).** Governing rules: `../AGENTS.md`.
> Decisions: ADR-001…ADR-004, `database-design.md`, `PRD.md`.
> Endpoints are implemented one operation at a time; see the per-operation specs
> in `operations/` for the agreed contract of each built endpoint.

## 1. Conventions

- Base URL: `NEXT_PUBLIC_API_URL` on the client (local: `http://localhost:5000`).
- All bodies are JSON. Success: `{ "data": ..., "meta": ... }`.
  Error: `{ "error": { "code": "...", "message": "...", "details?": ... } }`.
- No bare arrays, scalars, stack traces, or DB details in responses.
- MongoDB `_id` **is** returned, serialized as a 24-character hex string
  (owner decision 2026-12-19). Frontend types declare `_id: string`; do not
  rename it to `id` or strip it.
- Timestamps on the wire are ISO-8601 UTC strings.
- Calendar dates are `YYYY-MM-DD`; local times are `HH:mm` with Asia/Dhaka
  metadata. Audit timestamps are UTC instants and never derive a schedule date.
- Validate body, params, and query at the boundary. Unknown query fields are
  ignored, not trusted.
- Never trust client-supplied doctor id/name, clinic, fee, status, or identity.
  Derive them from the BetterAuth session server-side.

### Status codes
`200` OK · `201` Created · `204` No Content · `400` Bad Request · `401` No
session · `403` Wrong role · `404` Not Found · `409` Conflict (slot/booking/slug) ·
`422` Validation failed · `500` Genuine fault only.

### Error codes
`AUTH_REQUIRED` · `ROLE_FORBIDDEN` · `VALIDATION_FAILED` · `NOT_FOUND` ·
`SLOT_CONFLICT` · `BOOKING_CONFLICT` · `DEPARTMENT_EXISTS` ·
`DEPARTMENT_NOT_FOUND` · `USER_NOT_FOUND` · `PROFILE_IMAGE_NOT_CONFIGURED` ·
`IMAGE_UPLOAD_FAILED` · `PAYMENT_FAILED` ·
`AI_NOT_CONFIGURED` · `AI_UNAVAILABLE` · `AI_RESPONSE_INVALID` ·
`INTERNAL_ERROR`.

### Auth and roles
Session cookie is set by BetterAuth at `/api/auth/*`; the browser must send
credentials. `attachSession` reads it into `res.locals`; `requireRole(...)` guards
routes. Roles: `patient`, `operator`, `admin`. Operator must be verified to appear
in public listings. Unauthenticated → `401`; wrong role or suspended account →
`403` (`ACCOUNT_SUSPENDED` for any suspended role, enforced in `requireRole`).

### Pagination
Query: `page` (default 1), `pageSize` (default 12, max 50).
Meta: `{ "page": 1, "pageSize": 12, "total": 48, "totalPages": 4 }`.

## 2. Implemented endpoints

### `GET /`
Backend status for direct visits to the API origin. Public. `200` →
`{ "data": { "status": "ok", "service": "nirog-api" } }`. The Nirog web UI
lives on the separate client deployment.

### `GET /api/departments`
Public. `200` → `{ "data": [ { "_id", "name", "slug", "description",
"icon", "isActive", "createdAt", "updatedAt" } ], "meta": { "count": n } }`.
Only `isActive: true` departments, sorted by `name` ascending. Admin
create/update/deactivate lives at `/api/admin/departments`.

### `GET /api/health`
Public. `200` → `{ "data": { "status": "ok" } }`. Used for smoke checks.

### `/api/auth/*`
BetterAuth's own handler (sign-up, sign-in, sign-out, session, Google OAuth).
Mounted before `express.json()` because it reads the raw body. Contract is
library-owned; our additions are the user fields `role`, `isVerified`,
`isSuspended`. Sign-up enforces min 6 chars + upper + lower case and accepts
`role: "patient" | "operator"` (`admin` is never self-registered). When
`role: "operator"`, the body must also include `department`, `location`,
`clinicAffiliation`, `fee`, `qualification`, and `registrationNumber` (optional
`bio`, `profileImage`, `licenseDocumentUrl`); missing/invalid doctor fields are
rejected with `400` before user creation, and `user.create.after` creates the
linked `doctors` document with `isVerified: false`. See
`operations/auth-register-role-forms.md`.

## 3. Planned endpoints

### Doctors — public discovery
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `GET /api/doctors` | none | Compound filter: `department` (exact slug), `specialty` (case-insensitive **partial regex** on `department`, e.g. `cardio` → `cardiology`; regex chars escaped), `minFee`, `maxFee`, `location` (case-insensitive prefix), `q` (name), `sort`. Page/limit via `.skip()`/`.limit()`. Only verified, non-suspended doctors. **(Challenge 4)** |
| `GET /api/doctors/:id` | none | Verified-only public profile. |

`200` example:
```json
{
  "data": [{ "_id": "...", "name": "Dr. Ayesha Rahman", "department": "cardiology", "location": "Dhaka", "fee": 800, "rating": 4.8 }],
  "meta": { "page": 1, "pageSize": 12, "total": 48, "totalPages": 4 }
}
```

### Doctors — operator profile
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `GET /api/doctors/me` | `operator` | Own profile. |
| `POST /api/doctors/me` | `operator` | Create profile, submit licence document. |
| `PATCH /api/doctors/me` | `operator` | Update profile. |

### Slots — operator
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `GET /api/slots` | `operator` | `?date=&doctorId=`; own doctor only. |
| `POST /api/slots` | `operator` | Body: `date`, `startTime`, `endTime`, `fee`, `mode`. `doctorId`, `doctorName`, clinic derived from session. Duplicate time → `409 SLOT_CONFLICT`. |
| `PATCH /api/slots/:id` | `operator` | Own slots only. |
| `DELETE /api/slots/:id` | `operator` | Own slots only. |

### Appointments
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `POST /api/appointments` | `patient` | Body: `slotId`, `symptoms`, `medicalHistory`. Fee from slot. Conflicting confirmed booking → `409 BOOKING_CONFLICT`. **(Challenge 2)** |
| `GET /api/appointments` | `patient` | Own appointments, newest first. |
| `GET /api/appointments/:id` | owner | Owner, assigned operator, or admin. |
| `PATCH /api/appointments/:id/cancel` | owner patient | Pending only; `BR-05`. |
| `GET /api/appointments/queue` | `operator` | Own doctor's patients for a date. |
| `PATCH /api/appointments/:id/status` | `operator` | `Pending → In-Progress → Completed`. |
| `PATCH /api/appointments/:id/prescription` | `operator` | Prescription text + consultation note URL. |
| `PATCH /api/appointments/:id/attendance` | `operator` | Mark attendance. |

Status values: `Pending`, `Confirmed`, `In-Progress`, `Completed`, `Cancelled`
(OD-02 in `database-design.md` proposes five states).

### Payments (Stripe sandbox — owner decision 2026-12-21)
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `POST /api/payments/init` | `patient` | Returns gateway redirect URL; gateway code stays in `modules/payments`. |
| `GET/POST /api/payments/success` | gateway | Verify, save transaction, confirm appointment, redirect to client. |
| `GET/POST /api/payments/fail` | gateway | Save failed record, redirect. |
| `GET/POST /api/payments/cancel` | gateway | Save cancelled record, redirect. |
| `GET /api/payments/history` | `patient` | Own transactions. |

### Analytics
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `GET /api/analytics/operator` | `operator` | `$match`, `$group`, `$project`: revenue, monthly volume, avg rating per doctor. **(Challenge 1)** |
| `GET /api/analytics/admin` | `admin` | Revenue, users, active appointments, top specialties. |

### Admin
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `GET /api/admin/doctors/pending` | `admin` | Applications with licence documents. |
| `PATCH /api/admin/doctors/:id/verify` | `admin` | Approve or reject; action decides `isVerified`. |
| `PATCH /api/admin/users/:id/suspend` | `admin` | Toggle `isSuspended`. |
| `PATCH /api/admin/users/:id/role` | `admin` | Role change; never from signup. |
| `GET /api/admin/users` | `admin` | Accounts with role counts. |
| `GET /api/admin/bookings` | `admin` | All appointments, newest first, enriched with `patientName`/`patientEmail`. |
| `GET /api/admin/transactions` | `admin` | All gateway transactions, newest first, enriched with `patientName`/`patientEmail`; `meta` includes `count`, `paidCount`, `paidTotal`. |
| `GET /api/admin/departments` | `admin` | List all departments (sorted by name). |
| `POST /api/admin/departments` | `admin` | Create department; `name`, `slug`, `description`, `icon`, `isActive?`. Slug normalized lowercase; duplicate → `409 DEPARTMENT_EXISTS`. |
| `PATCH /api/admin/departments/:id` | `admin` | Update / toggle active; `name`, `description`, `icon`, `isActive`. Slug immutable; empty update → `422`. |

### AI assistant
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `POST /api/ai/chat` | `patient` | Body: `message` (1–1000 chars). Returns `{ guidance, suggestedDepartment, specialists, disclaimer }` (FR-39…FR-41); specialists come from verified `doctors`, disclaimer always present. Provider: Gemini / Google AI Studio. |

### Profile and contact
| Endpoint | Auth | Notes |
| --- | --- | --- |
| `PATCH /api/profile` | any | Name (1–80), bio (0–500), phone (0–30); session-derived user id; `200` → allow-listed profile view. |
| `POST /api/profile/avatar` | any | Raw image body (`image/*`, max 2 MB) uploaded to ImgBB; stores URL on `user.image` and returns profile view. |
| `POST /api/contact` | none | Name, email, subject, message → support ticket. |
| `POST /api/uploads/avatar` | none | Raw `image/*` body ≤2 MB uploaded to ImgBB; `200` → `{ "data": { "url": "..." } }` for use in registration. |

## 4. Same-change rule

Any endpoint added or changed must update this document in the same change,
and `AGENTS.md` §3.6 conventions apply even where a row above is still planned.
