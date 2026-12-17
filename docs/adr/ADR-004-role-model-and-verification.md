# ADR-004 — Role model and doctor verification

**Status: Accepted (owner, 2026-12-17).**

## Context
The platform has three roles: Admin, Operator (doctor/clinic provider), and
User (patient). The requirement says registration includes role selection
(Patient or Doctor/Operator) and that admins review and verify doctor
credentials before a specialist becomes bookable. The previous project kept new
accounts as `passenger` and changed roles later; that does not match this
requirement.

## Options
1. **Role chosen at signup, operator pending verification** — matches requirement.
2. **Default patient, admin upgrades later** — simpler, but deviates from requirement.
3. **Free role selection, no verification** — deviates from requirement and
   lets unverified doctors appear in search.

## Decision
Choose **option 1**. The user record carries one role: `patient`, `operator`, or
`admin`. Signup offers `patient` and `operator` only; `admin` is never
self-registered. A new `operator` is unverified and cannot appear in the public
specialist catalog or accept bookings until an admin approves the submitted
license/certificate. Admins can approve/reject, toggle the verification badge,
suspend/reactivate accounts, and change roles.

Working field names are `role`, `isVerified`, and `isSuspended`; exact names and
types are fixed in `docs/database-design.md` before the data operation.

## Trade-offs
- **Gain:** satisfies the requirement; keeps patients safe from unverified providers.
- **Cost:** an extra approval step; patient-visible doctor lists must filter by
  verification status on every query.

## Consequences
- Role checks read the role from the BetterAuth session server-side, never from
  a request body or a client-only state value.
- Public doctor search applies `isVerified: true` (and not suspended) in its
  `$match` stage — this also feeds Challenge 4.
- Admin endpoints are gated by a `requireRole("admin")` middleware.
