# ADR-003 — Authentication via BetterAuth

**Status: Accepted (owner + mentor 2026-12-17; mounting decided in OP-003).
Resolves UD-01.**

## Context
The requirement allows BetterAuth / NextAuth or JWT with role-based middleware.
The owner was unsure about "BetterAuth + JWT" and confirmed with a mentor that
BetterAuth already provides JWT/session tokens and supports role-based access.
A second, hand-written JWT system would duplicate identity and invite drift.

## Options
1. **BetterAuth only** — one auth system; its session/JWT mechanism is the token
   the server validates; roles stored on the user record.
2. **BetterAuth + separate hand-rolled JWT on Express** — two systems to sync.
3. **NextAuth** — alternative auth library; less aligned with a standalone Express API.

## Decision
Choose **option 1**. BetterAuth with the MongoDB adapter is the only auth
system. The requirement's "JWT" wording is satisfied by BetterAuth's own
session/token mechanism — no separate JWT layer is added. Roles (`admin`,
`operator`, `patient`) live on the user record and are checked by server-side
middleware on `/api/appointments`, `/api/slots`, and `/api/admin/*`.

**UD-01 resolved (OP-003):** BetterAuth is mounted on the **Express server**.
`app.ts` serves the BetterAuth handler under `/api/auth/*` and the MongoDB
adapter uses the native driver (ADR-002). The Next.js client calls BetterAuth
through its browser client with the server URL as base, and relies on the
cookie set by Express — there is no second session validator in Next.js. This
matches the previous project and keeps identity in one place. Exact library
version and configuration options are pinned in the install/auth operations.

## Trade-offs
- **Gain:** one identity source, less code, mentor-approved, role middleware
  maps directly to Challenge 3.
- **Cost:** the exact mount point and admin plugin configuration are not yet
  fixed; deployment must keep cookie/session behavior working across the two
  Vercel project domains.

## Consequences
- No `bcrypt`/`scrypt` code, no token signing code, and no `localStorage` token
  storage are written by us — BetterAuth handles these.
- Password policy (min 6 chars, one uppercase, one lowercase) is configured in
  BetterAuth, not hand-validated twice.
- Private-route refresh must preserve auth state on the deployed build.
- Client and server are on different origins in production, so the browser call
  must send credentials and CORS must allow the client origin explicitly. The
  exact cookie attributes are configured in the auth operation (see `architecture.md`).
- The role model and verification workflow are recorded in ADR-004.
