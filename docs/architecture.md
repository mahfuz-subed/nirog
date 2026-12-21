# Architecture — Nirog (v1)

> **Status: Created by OP-003 (2026-12-17).** Governing rules: `../AGENTS.md`.
> Decisions: ADR-001 (two packages), ADR-002 (native driver), ADR-003
> (BetterAuth on Express), ADR-004 (roles), `database-design.md`.
> This document describes shape and boundaries, not endpoint details (those go
> in `api-specification.md`, not yet created).

## 1. System shape

```
Browser
   │  HTTPS
   ▼
Vercel — client/  (Next.js App Router, TypeScript, Tailwind v4)
   │  REST over HTTP/JSON, credentials included
   ▼
Vercel — server/  (Express as a Vercel function, TypeScript)
   ├── BetterAuth handler at /api/auth/*  (ADR-003)
   ├── auth + role middleware  →  feature modules
   └── native MongoDB driver  →  MongoDB Atlas
                │
                ├── Stripe sandbox gateway    (UD-03 resolved 2026-12-21)
                ├── Gemini / Google AI SDK    (UD-04 resolved 2026-12-21)
                └── ImgBB API                 (avatar upload)
```

Two independent packages; no monorepo tooling and no shared source imports.
The client talks to the server only over HTTP (ADR-001).

## 2. Authentication placement (UD-01 resolved)

- BetterAuth is **mounted on the Express server** in `app.ts` under `/api/auth/*`,
  using its MongoDB adapter with the native driver.
- The Next.js client uses the BetterAuth browser client with the server URL as
  its base URL. It relies on the cookie set by Express; there is no second JWT
  validator and no `localStorage` token.
- Role and verification fields live on the `user` document (ADR-004,
  `database-design.md` §2.1). Protected routes read identity from the session
  server-side, never from a request body.
- The two Vercel projects have different hostnames, so
  browser calls must include credentials and CORS must allow the exact client
  origin. Exact cookie attributes and library options are set during the auth
  operation — no extra auth layer is added.
- Refreshing a private route must keep the session valid (NFR-05).

## 3. Server boundaries

```
server/src/
├── config/       env parsing, constants (no secrets)
├── db/           MongoDB connection (native driver)
├── middlewares/  session extraction, requireRole, error handler
├── modules/
│   ├── auth/     BetterAuth mount + session helper
│   ├── doctors/  profile, verification state, public search (Challenge 4)
│   ├── slots/    slot CRUD + collision index (BR-03)
│   ├── appointments/ booking, status, queue, cancellation (Challenge 2)
│   ├── payments/ gateway-agnostic adapter + callbacks + transactions
│   ├── admin/    verification, roles, departments, analytics, audit
│   ├── analytics/ aggregation endpoint (Challenge 1)
│   └── ai/       chat, triage prompt, safety disclaimer
├── app.ts        Express app factory (no listen())
└── server.ts     only file that calls listen()
```

Each module keeps the four-file shape from ADR-001:
`*.model.ts` (collection + types), `*.service.ts` (business rules + data access),
`*.controller.ts` (request/response mapping), `*.routes.ts` (routing only).

Rules:
- Routes contain no domain logic; controllers do not query MongoDB; services
  own the rules; models own collection access.
- `app.ts` is exported so a future test tool can exercise the app without a port.
- No generic `utils/`, `helpers/`, or `common/` folders without a documented need.

## 4. Client boundaries

```
client/src/
├── app/                 App Router pages (public + /dashboard/*)
├── components/          small, colocated UI pieces
├── api/                 one client module per feature (no URL building in JSX)
└── lib/                 shared theme tokens, toast setup, session helper
```

- Server Components for static shells; `"use client"` only where state or the
  API is used.
- All API calls go through `client/src/api/<feature>.ts`. Components render
  data and handle events; they never build URLs or parse raw responses.
- Navbar reads role from the session helper to render the dropdown and the
  role-specific dashboard link (FR-08).
- Tailwind tokens define the emerald/lime palette plus semantic status colors.
- No `alert()`/`confirm()`/`prompt()`; toasts only (NFR-02).

## 5. Request flows

**Public doctor search (Challenge 4)**
`Search UI → api/doctors.ts → GET /api/doctors?department=&minFee=&maxFee=&location=&sort=&page=&limit=
→ doctors.routes → controller → service builds compound filter → driver
find().sort().skip().limit() → { data, meta }`.

**Slot creation (operator)**
`Form → POST /api/slots → auth middleware → requireRole("operator") → controller
→ service injects doctorId/name/clinic from session → insert → 201`. Duplicate
time hits the unique slot index → `409` (BR-03/04).

**Booking (patient)**
`POST /api/appointments → requireRole("patient") → service checks slot +
patient symptoms → insert status Pending → payment`. A second Confirmed
appointment for the same doctor/date/time hits the partial unique index →
`409` (Challenge 2).

**Payment**
`Client → POST /api/payments/init → gateway sandbox → gateway redirects to
/api/payments/success | /fail | /cancel → transaction saved → redirect back to
the client page`. Gateway-specific code stays inside the `payments` module so
the gateway can change without touching other modules (FR-36…FR-38).

**AI assistant**
`Chat UI → POST /api/ai/chat → ai service calls chosen SDK → response includes
department suggestion, relevant specialists, and the safety disclaimer
(FR-39…FR-41)`. No medical diagnosis is stated as fact (BR-09).

## 6. Integration points

| Integration | Module | Decision status |
| --- | --- | --- |
| MongoDB Atlas | `db/`, every model | Native driver accepted (ADR-002) |
| BetterAuth | `modules/auth/` | Mount point accepted (ADR-003); version pending UD-06 |
| Payment gateway | `modules/payments/` | Stripe sandbox; adapter keeps it swappable |
| AI provider | `modules/ai/` | Gemini / Google AI Studio |
| ImgBB | profile flow | Key required (A-04) |
| Deployment | Vercel for both (`client/` and `server/` as two projects) | NFR-05 |

## 7. Deployment topology

- Both packages deploy to Vercel as **two separate projects**. `app.ts` exporting
  the app (no `listen()`) fits Vercel's function model. Public API URL is the
  only `NEXT_PUBLIC_*` value needed.
- Every env-sensitive value (DB URI, auth secret, gateway keys, AI key, ImgBB
  key) lives in the server environment; `.env.example` holds keys only.
- No CORS, 404, or 504 errors on route reload. Next.js handles client-side
  route refreshes; the server exposes a simple health route for smoke checks.
- Two processes mean two builds; a change to the API contract requires updates
  in both packages (ADR-001 trade-off).

## 8. Trade-offs

- **Gain:** one identity source, explicit REST contract, independently
  deployable backend, matches the owner's previous project.
- **Cost:** cross-origin cookie configuration, two processes/builds, no shared
  TypeScript types across the HTTP boundary — mitigated by the hand-maintained
  contract in `api-specification.md`.

## 9. Still open (do not decide here)

UD-05 test tooling only (UD-03 = Stripe, UD-04 = Gemini, component kit = shadcn),
UD-06 exact versions, UD-07 Google OAuth, and OD-01…OD-05 in
`database-design.md`. Any change to the boundaries above needs an ADR and owner
approval.
