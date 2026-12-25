# Testing — Role-based manual test flows

> **Created 2026-12-25.** Governing rules: `../AGENTS.md`. Per-operation specs:
> `operations/`. This is a **manual smoke checklist** (no test runner in v1).
> Run the steps **in order**: each role depends on data created by the previous
> one.

## Prerequisites

- `server/` and `client/` dev servers running (`npm run dev` in each).
- `.env` configured: `MONGODB_URI`, BetterAuth secrets, `STRIPE_SECRET_KEY`,
  `AI_API_KEY` + `AI_MODEL`, `IMGBB_API_KEY`, `SERVER_ORIGIN`.
- Demo data seeded (`npm run seed` in `server/`). Use a fresh/incognito browser
  profile so no stale cookies affect role checks.
- Demo credentials:
  | Role | Email | Password |
  | --- | --- | --- |
  | Admin | `admin@nirog.com` | `Admin@123` |
  | Operator | `doctor@nirog.com` | `Doctor@123` |
  | Patient | `patient@nirog.com` | `Patient@123` |
- Clean up any temporary accounts/appointments you create, or re-run `npm run seed`.

## Flowchart (follow arrows top-to-bottom)

```mermaid
flowchart TD
  START([Setup: servers + seed + incognito]) --> G1

  subgraph GUEST["0 · Guest / Public"]
    G1[Home: hero, featured doctors, 6 departments, how it works, trust metrics] --> G2
    G2[Hero specialty search: cardio + city -> /doctors?specialty=cardio&city=...] --> G3
    G3[Catalog: specialty partial match, department, fee, location, sort, pagination] --> G4
    G4[Doctor detail + public slot picker] --> G5
    G5[About + Contact form -> support ticket] --> G6
    G6[Protected routes -> /login?callbackUrl; /ai-assistant -> login prompt] --> G7
    G7[Register with password rule + ImgBB photo -> /dashboard/patient]
  end

  G7 --> P1
  subgraph PATIENT["1 · Patient"]
    P1[Dashboard: next appointment, counts, quick actions] --> P2
    P2[Profile: name/bio/phone + ImgBB avatar upload] --> P3
    P3[AI chat: triage + department + specialists + disclaimer] --> P4
    P4[Book slot: symptoms/history -> Pending/Unpaid + Stripe Checkout] --> P5
    P5[Payment callbacks: success / fail / cancel] --> P6
    P6[Appointments: status badges, cancel pending, Pay now] --> P7
    P7[Payment history + printable receipt] --> P8
    P8[Hard refresh + Logout toast]
  end

  P5 --> O1
  subgraph OPERATOR["2 · Operator"]
    O1[Login: unverified state + own profile with licence URL] --> O2
    O2[Slots CRUD: collision 409, past date 422, session-derived identity] --> O3
    O3[Queue: symptoms/history, attendance, status, prescription, note URL] --> O4
    O4[Analytics: revenue/volume/rating + dashboard overview] --> O5
    O5[AI link hidden + /ai-assistant fallback; Logout]
  end

  O1 --> A1
  subgraph ADMIN["3 · Admin"]
    A1[Dashboard overview metrics] --> A2
    A2[Doctor verification: approve/reject, licence, suspend/reactivate] --> A3
    A3[Users & roles: role change, self-change 403, suspend] --> A4
    A4[Departments: create, duplicate 409, edit, toggle active] --> A5
    A5[All bookings + transaction audit + global analytics] --> A6
    A6[AI link hidden + /ai-assistant fallback; Logout]
  end

  A6 --> X1
  subgraph FINAL["4 · Cross-cutting checks"]
    X1[401/403 on /api/appointments, /api/slots, /api/admin/*] --> X2
    X2[Challenge 2: duplicate confirmed booking -> 409] --> X3
    X3[Challenge 1: aggregation; Challenge 4: compound search + pagination] --> X4
    X4[Hard refresh of private routes; no alerts/Lorem; card heights] --> DONE([Ready to submit])
  end
```

---

## 0 · Guest / Public
- [ ] **G1 Home** — `/`: animated hero with **Specialty + City** inputs; Featured Specialists (dynamic); 6 department cards; 4-step How It Works; trust metrics + testimonial slider; navbar links + Login/Register; footer disclaimer, copyright, quick links, brand/X icons.
- [ ] **G2 Hero specialty search** — enter `cardio` + `dhaka`, submit → `/doctors?specialty=cardio&city=dhaka`; results show `cardiology` doctors in `dhaka`.
- [ ] **G3 Catalog filters (Challenge 4)** — `/doctors`: single "Specialty" field with partial match (`cardio`, `medicine`, `general medicine`; Department Select removed; department cards still use exact `?department=<slug>`), fee min/max, location prefix, name, sort (rating/fee/name), pagination via `.skip()`/`.limit()`; `.*` returns 0 (regex escaped); sidebar/card heights consistent.
- [ ] **G4 Doctor detail** — open a doctor card → `/doctors/:id`: profile, qualification, registration, clinic, rating, available-slot picker; direct `/doctors?department=cardiology` from department cards works.
- [ ] **G5 About + Contact** — `/about` (vision, mission, advisory team, partners, clinical standards); `/contact` (form Name/Email/Subject/Message → Sonner toast + ticket saved; hotlines, emergency number, map).
- [ ] **G6 Access control** — visiting `/dashboard/patient` → `/login?callbackUrl=%2Fdashboard%2Fpatient`; `/ai-assistant` shows the patient-login prompt (no chat form).
- [ ] **G7 Register (patient)** — `/register`: password rules (`abc` rejected, `Abc123` accepted); upload a JPG/PNG ≤2 MB via ImgBB → preview + toast; role = Patient → lands on `/dashboard/patient` (**not** `/profile`).

## 1 · Patient
- [ ] **P1 Dashboard** — `/dashboard/patient`: greeting, next appointment or empty state, total/awaiting-payment/completed counts, 4 quick actions (all links work), hard refresh keeps session.
- [ ] **P2 Profile** — `/profile`: edit name, phone, bio → "Profile updated" toast; upload avatar via ImgBB → preview updates and renders (not broken); email disabled; navbar avatar reflects uploaded image after reload; "Back to dashboard" works.
- [ ] **P3 AI assistant** — `/ai-assistant`: navbar link visible; submit symptoms (e.g. "itchy red skin rash") → triage guidance, `suggestedDepartment` (`dermatology`), 3 real verified specialist links, fixed safety disclaimer shown both in banner and reply; no definitive diagnosis.
- [ ] **P4 Book + pay** — `/doctors/:id`: pick an available slot, enter symptoms/history, submit → redirects to Stripe Checkout (sandbox) for `Pending`/`Unpaid` booking.
- [ ] **P5 Payment callbacks** — test `/api/payments/success?session_id=…` (transaction saved, appointment `Confirmed`/`Paid`), `/fail` and `/cancel` (status recorded, redirect to client pages); no stack traces or CORS errors.
- [ ] **P6 Appointments** — `/dashboard/patient/appointments`: status badges (Pending/Confirmed/Completed/Cancelled), "Pay now" on Pending+Unpaid, "Cancel" on Pending only → toast + status flips to Cancelled.
- [ ] **P7 Payment history** — `/dashboard/patient/payments`: transaction rows, booking reference, amount, gateway, printable HTML receipt with doctor registration/fee/payment confirmation.
- [ ] **P8 Session end** — hard refresh on private routes stays logged in; Logout clears session + Sonner toast; navbar shows Login/Register.

## 2 · Operator
- [ ] **O1 Profile & verification state** — log in as `doctor@nirog.com`; confirm unverified operators cannot appear in `/api/doctors` before approval; `/dashboard/operator/profile` or operator profile form saves licence document URL; AI link hidden in navbar, `/ai-assistant` shows "patient accounts only" fallback.
- [ ] **O2 Slots CRUD** — `/dashboard/operator/slots`: create a future slot (date, start/end, fee, mode In-Person/Online); doctor ID/name/clinic injected from session; duplicate time → `409 SLOT_CONFLICT`; past date → `422`; edit and delete own slots.
- [ ] **O3 Patient queue** — `/dashboard/operator/patients`: sees the booking created in P4/P5 with symptoms/history; mark attendance; advance `Confirmed → In-Progress → Completed`; issue prescription + optional note URL → Sonner toast; date filter works.
- [ ] **O4 Analytics & dashboard** — `/dashboard/operator/analytics`: monthly revenue/volume/avg rating from aggregation; `/dashboard/operator`: today's queue + earnings cards + quick actions; hard refresh keeps session.
- [ ] **O5 Role guard + logout** — visit `/dashboard/admin` → redirected to `/dashboard/operator`; Logout clears session with toast.

## 3 · Admin
- [ ] **A1 Overview** — `/dashboard/admin`: total users, platform revenue (৳), active appointments, pending verifications, 6 management shortcuts.
- [ ] **A2 Doctor verification** — `/dashboard/admin/doctors`: pending applications with licence document link; Approve/Reject → toast + card removed + doctor appears/disappears from public catalog; **Suspend / Reactivate** flips label and updates `user.isSuspended`.
- [ ] **A3 Users & roles** — `/dashboard/admin/users`: role counts; change a user's role → toast + counts update; Suspend/Reactivate; own-row controls disabled (API self-change/self-suspend → `403`).
- [ ] **A4 Departments** — `/dashboard/admin/departments`: create (e.g. Radiology), duplicate slug → `409 DEPARTMENT_EXISTS`, edit name/description/icon (slug immutable), Deactivate/Activate → catalog link stays valid.
- [ ] **A5 Oversight & audit** — `/dashboard/admin/bookings` (all bookings, patient name/email, status/payment badges), `/dashboard/admin/transactions` (records, `meta.paidCount`, `paidTotal`), `/dashboard/admin/analytics` (users, revenue, active, top specialties).
- [ ] **A6 Role guard + logout** — `/ai-assistant` link hidden and direct visit shows fallback; Logout works.

## 4 · Cross-cutting / final checks
- [ ] **X1 Auth middleware** — with `curl`/Postman: no cookie → `401` on `POST /api/appointments`, `GET/POST /api/slots`, `GET /api/admin/*`, `PATCH /api/profile`; patient cookie on `/api/admin/*` → `403`; admin on `POST /api/ai/chat` → `403`.
- [ ] **X2 Challenge 2 (collision)** — confirm one booking for a slot, then attempt a second identical `(doctorId, date, startTime)` → `409 BOOKING_CONFLICT`; duplicate slot creation → `409 SLOT_CONFLICT`; unique partial index visible in Atlas.
- [ ] **X3 Challenges 1 & 4** — `GET /api/analytics/operator` returns `$match`/`$group`/`$project` monthly stats; `GET /api/doctors?specialty=cardio&minFee=0&maxFee=1000&location=dhaka&sort=fee_asc&page=1&pageSize=12` returns `{ data, meta }` with correct pagination.
- [ ] **X4 UI/persistence** — hard refresh of `/dashboard/patient`, `/dashboard/operator`, `/dashboard/admin/*` keeps auth state (no 404/504); grep confirms no `alert()`/`confirm()`/`prompt()` or Lorem Ipsum; no `i.ibb.co` broken avatars; deployment CORS clean.
