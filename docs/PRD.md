# Product Requirements Document — Nirog (v1)

> **Status: Draft for review (OP-001, 2026-12-17).** Governing rules: `../AGENTS.md`.
> This document records requirements, not solutions. Architecture and data
> decisions live in `adr/` and `database-design.md` (created by OP-002).
> Stable IDs here are referenced by `requirements-traceability.md` (planned).

## 1. Product summary

Nirog connects patients with verified medical specialists, private clinics,
and diagnostic centres. Patients discover specialists, consult an AI health
assistant, book in-person or online slots, and pay through a sandbox gateway.
Operators manage schedules, patient queues, prescriptions, and earnings. Admins
verify credentials, manage departments, and audit bookings and revenue.

## 2. Roles and permissions

| Role | Registered by | Can do |
| --- | --- | --- |
| `patient` | Self at signup | Discover doctors, book/pay, view/cancel own appointments, chat with AI, manage profile. |
| `operator` | Self at signup, **unverified** until admin approval | Manage own profile/slots, patient queue, status, prescriptions, earnings. |
| `admin` | Never self-registered; assigned by admin | Verify doctors, manage departments/roles, view all bookings, analytics, transactions. |

## 3. Functional requirements

Priorities: **P0** = mandatory assignment scope, **P1** = required but
credential/external-dependent (owner decision may be needed), **P2** = optional
distinction feature (out of v1 unless added).

### 3.1 Identity and access

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-01 | Register with name, email, password, role selection (`patient`/`operator`), profile image URL. | P0 | ADR-003, ADR-004 |
| FR-02 | Login with email and password using BetterAuth. | P0 | ADR-003 |
| FR-03 | Google OAuth login option. | P1 | UD-07 |
| FR-04 | Password policy: minimum 6 chars, at least one uppercase and one lowercase. | P0 | ADR-003 |
| FR-05 | Logout clears the session and shows a toast. | P0 | NFR-02 |
| FR-06 | Role-based middleware protects `/api/appointments`, `/api/slots`, `/api/admin/*` (`401`/`403`). | P0 | Challenge 3 |
| FR-07 | Private-route refresh preserves authentication state. | P0 | NFR-05 |

### 3.2 Public pages and discovery

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-08 | Navbar: Nirog brand wordmark, Home / Find Specialists / Clinics & Departments / How It Works (links to `/#how-it-works` home section) / AI Health Assistant; unauthenticated Login + Register; authenticated avatar, name, role badge, dropdown (dashboard, appointments/schedule, profile, logout). | P0 | NFR-04 |
| FR-09 | Footer: brand logo, health disclaimer, copyright, quick links, social links with X logo. | P0 | NFR-04 |
| FR-10 | Animated hero banner with quick search by doctor name or city (owner decision 2026-12-20; the name field maps to the API's `q`). | P0 | NFR-04 |
| FR-11 | Featured verified specialists fetched dynamically from MongoDB. | P0 | BR-01 |
| FR-12 | Browse-by-department cards: Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine. | P0 | FR-32 |
| FR-13 | How Nirog Works (Find Doctor → Pick Slot → Instant Payment → Get Consultation), trust metrics, testimonial slider. | P0 | NFR-03 |
| FR-14 | All Doctors catalog: search, department filter, fee range, location, sorting, server-side pagination, instant booking links. | P0 | Challenge 4 |
| FR-15 | About Us: vision, mission, advisory team, partner centres, clinical standards. | P0 | NFR-03 |
| FR-16 | Contact: form (name, email, subject, message), support hotlines, emergency helpline, map, support ticket submission. | P0 | NFR-03 |

### 3.3 Patient

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-17 | Book an available slot; reject a colliding confirmed slot with a clean error. | P0 | Challenge 2 |
| FR-18 | My Appointments: upcoming and completed consultations with status badges (Pending, Confirmed, Completed, Cancelled). | P0 | BR-06 |
| FR-19 | Payment history with transaction records and receipt download. | P0 | FR-38 |
| FR-20 | Cancel a pending appointment with real-time backend update. | P0 | BR-05 |
| FR-21 | Profile settings: personal info, bio, phone, avatar upload via ImgBB. | P0 | NFR-01 |

### 3.4 Operator

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-23 | Create/manage professional profile and submit medical licence documents. | P0 | ADR-004 |
| FR-24 | Create slots with date, start/end time, fee, mode (In-Person/Online); doctor id, clinic affiliation, and doctor name injected from the session. | P0 | BR-04 |
| FR-25 | Edit/remove slots; prevent multiple slots at the same time for one doctor. | P0 | BR-03 |
| FR-26 | My Patients Queue: patient lists, medical history/symptom logs, attendance marking. | P0 | BR-06 |
| FR-27 | Update progress Pending → In-Progress → Completed. | P0 | BR-06 |
| FR-28 | Write/issue digital prescriptions and attach downloadable consultation notes. | P0 | FR-18 |
| FR-29 | Analytics: total appointments, revenue, patient feedback scores. | P0 | Challenge 1 |

### 3.5 Admin

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-30 | Review pending doctor applications and submitted licence/certificate documents; approve or reject. | P0 | ADR-004 |
| FR-31 | Toggle verification badge, suspend/reactivate doctors, manage user roles. | P0 | BR-08 |
| FR-32 | Manage platform categories/departments. | P0 | FR-12 |
| FR-33 | Global overview analytics: revenue, users, active appointments, top specialties. | P0 | Challenge 1 |
| FR-34 | Transaction audit across all payment records. | P0 | FR-38 |
| FR-35 | Oversee all system bookings. | P0 | FR-06 |

### 3.6 Payments (Stripe sandbox — owner decision 2026-12-21)

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-36 | Sandbox payment gateway connection to confirm bookings. | P0 | UD-03 |
| FR-37 | Handle `/success`, `/fail`, `/cancel` callback redirects. | P0 | FR-36 |
| FR-38 | Save transaction ID, booking reference, payment status (Paid/Unpaid), timestamp. | P0 | NFR-01 |

### 3.7 AI Health Assistant

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-39 | Interactive chat interface for symptoms and health questions. | P0 | UD-04 |
| FR-40 | Initial triage guidance, recommended department, and relevant specialists on the platform. | P0 | FR-14 |
| FR-41 | Safety disclaimer on AI guidance. | P0 | BR-09 |

### 3.8 Mandatory technical challenges

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| FR-42 | `GET /api/analytics/operator` using `$match`, `$group`, `$project`: total revenue, monthly appointment volume, average patient rating per doctor. | P0 | Challenge 1 |
| FR-43 | Compound doctor search with department, min/max fee, location; sorting; server-side `.skip()`/`.limit()`. | P0 | Challenge 4 / FR-14 |
| FR-44 | Reject confirmed-slot collisions with a clean error response. | P0 | Challenge 2 / FR-17 |

## 4. Non-functional requirements

| ID | Requirement | Pri | Refs |
| --- | --- | --- | --- |
| NFR-01 | Secrets in env vars only (`.env` / `.env.local`); `.env.example` keys only. | P0 | ADR-002 |
| NFR-02 | Toast notifications only; never `alert()`, `confirm()`, `prompt()`. | P0 | AGENTS §5 |
| NFR-03 | No Lorem Ipsum; all content realistic medical data. | P0 | AGENTS §5 |
| NFR-04 | Visual hierarchy, harmonious contrast, balanced whitespace, clear typography, consistent card heights; responsive. | P0 | AGENTS §3.4 |
| NFR-05 | Deployed on Vercel (client and server as two projects) with no CORS, 404, or 504 on route reload; auth persists on refresh. | P0 | ADR-001 |
| NFR-06 | At least 32 meaningful commits in the single repository (owner-made; mix of client and server work). | P0 | Submission |
| NFR-07 | Both READMEs include project name, summary, live URL, test credentials (Admin/Operator/Patient), local setup, key features. | P0 | Submission |
| NFR-08 | Consistent error envelope `{ error: { code, message } }`; no stack traces. | P0 | AGENTS §3.6 |
| NFR-09 | Calendar dates as `YYYY-MM-DD`, local `HH:mm` times, UTC only for audit timestamps. | P0 | ADR-002 (pending) |
| NFR-10 | Role and ownership checks enforced server-side, not only in UI. | P0 | ADR-003, ADR-004 |

## 5. Business rules

| ID | Rule |
| --- | --- |
| BR-01 | Only verified, non-suspended operators appear in public specialist listings. |
| BR-02 | An unverified operator cannot accept bookings. |
| BR-03 | A doctor cannot have two slots overlapping at the same date/time. |
| BR-04 | `doctorId`, `doctorName`, and clinic affiliation are derived from the session, never from the request body. |
| BR-05 | Only the owning patient may cancel, and only while the appointment is Pending. |
| BR-06 | Status flow: Pending → In-Progress → Completed; Cancelled is terminal. |
| BR-07 | An appointment becomes Confirmed only after payment verification succeeds. |
| BR-08 | `admin` is never self-registered; role changes are admin-only. |
| BR-09 | AI output is guidance only: it never states a definitive diagnosis and always carries the medical disclaimer. |
| BR-10 | Consultation fee is derived from the stored slot, never from client input. |

## 6. Acceptance criteria

| ID | Criterion |
| --- | --- |
| AC-01 | A patient registers with a valid role and password. |
| AC-02 | An operator registers as unverified and is absent from public doctor search. |
| AC-03 | Weak passwords (short, missing upper/lower case) are rejected. |
| AC-04 | Login issues a session that survives a hard refresh. |
| AC-05 | Logout clears the session and shows a toast. |
| AC-06 | Protected route without a session returns `401`. |
| AC-07 | Wrong-role request to a protected route returns `403`. |
| AC-08 | Navbar shows the role-specific dashboard link when authenticated. |
| AC-09 | Home featured doctors load from MongoDB and are verified only. |
| AC-10 | Department cards filter the doctor catalog. |
| AC-11 | All Doctors supports compound filters, sorting, and pagination. |
| AC-12 | Operator slot creation injects doctor id/name/clinic from the session. |
| AC-13 | Duplicate slot creation is rejected with `409`. |
| AC-14 | Booking a colliding confirmed slot returns a clean `409`. |
| AC-15 | Appointment status badges render for all four statuses. |
| AC-16 | Patient can cancel only their own pending appointment. |
| AC-17 | Operator can advance status, write a prescription, and attach a note. |
| AC-18 | Operator analytics shows appointment, revenue, and rating totals. |
| AC-19 | Admin approves/rejects a pending doctor application. |
| AC-20 | Admin analytics and transaction audit display platform-wide data. |
| AC-21 | Payment `success`, `fail`, and `cancel` callbacks are handled. |
| AC-22 | A transaction record stores reference, status, and timestamp. |
| AC-23 | AI replies recommend a department and specialists and show the disclaimer. |
| AC-24 | No browser alert/confirm/prompt exists; toasts are used instead. |
| AC-25 | Patient profile updates including ImgBB avatar upload. |
| AC-26 | Contact form submits a support ticket. |
| AC-27 | Private-route refresh works on the deployed URL. |
| AC-28 | Commit counts meet NFR-06. |
| AC-29 | Both READMEs meet NFR-07. |

## 7. Assumptions and dependencies

| ID | Assumption |
| --- | --- |
| A-01 | A MongoDB Atlas cluster and connection string are available. |
| A-02 | Sandbox gateway credentials can be obtained (SSLCommerz or Stripe). |
| A-03 | An AI provider API key is available. |
| A-04 | An ImgBB API key is available. |
| A-05 | Google OAuth credentials are available (see UD-07). |
| A-06 | One public GitHub repository holds both packages and the docs. |
| A-07 | A Vercel account is available for both projects. |
| A-08 | Submission identity derived from the rename: `admin@nirog.com` and `nirog-health.vercel.app`. Admin account created by S-17 (`Admin@123`); live URL still to be confirmed at deployment. |

## 8. Resolved decisions

See `adr/README.md` and `../AGENTS.md` §8: two packages + modular server
(ADR-001), BetterAuth only with roles (ADR-003), role at signup + operator
verification (ADR-004), assignment-scoped security, toast-only UI, Stripe
sandbox payments and Gemini AI (owner decisions 2026-12-21).

## 9. Open decisions

| ID | Item | Where it will be resolved |
| --- | --- | --- |
| UD-01 | BetterAuth mount point (Express server vs Next.js client) | **Resolved (OP-003):** Express server, `/api/auth/*`; ADR-003 amended. |
| UD-02 | Native driver vs Mongoose; validation approach | **Resolved (OP-002):** native driver + `express-validator`; ADR-002 Accepted. |
| UD-03 | SSLCommerz sandbox vs Stripe | **Resolved (2026-12-21): Stripe sandbox.** |
| UD-04 | AI provider SDK | **Resolved (2026-12-21): Gemini / Google AI Studio.** |
| UD-05 | Component kit and test tooling | **Component kit resolved (2026-12-19): shadcn**; test tooling still open. |
| UD-06 | Exact package versions | **Resolved (OP-006):** pinned in both manifests and lockfiles. |
| UD-07 | Google OAuth: attempt or document as a gap if credentials are unavailable? | **Resolved (S-06):** credentials provided; enabled; Google signups default to `patient`. |

## 10. Traceability note

FR/NFR/BR/AC IDs are stable. A future `requirements-traceability.md` will map
each ID to a backlog task, code module, and verification check. Do not renumber
these IDs when adding requirements — append new ones instead.
