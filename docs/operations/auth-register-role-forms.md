# AUTH-REGISTER-ROLE-FORMS — Toggle signup with doctor profile creation

> **Status: Approved 2026-12-26 (owner, "do all at once").**
> Governing rules: `../../AGENTS.md`. Decisions: ADR-003 (BetterAuth only),
> ADR-004 (role model + verification). No new dependency, no server change to
> the auth system beyond BetterAuth's existing `databaseHooks`.

## Problem

An operator who signs up has a BetterAuth user with `role: "operator"` but no
`doctors` document linked to their `userId`. Slot creation
(`server/src/modules/slot/slot.controller.ts` `actor()`) derives doctor id,
name, and clinic from that document (AGENTS §5), so it returned
`404 DOCTOR_PROFILE_NOT_FOUND` ("Create your doctor profile first").

## Scope

- `client/src/app/register/page.tsx` — replace role radios with a two-option
  toggle (Patient / Doctor) and show distinct fields per option.
- `server/src/modules/auth/auth.model.ts` — validate doctor fields in
  `user.create.before` and create the `doctors` document in `user.create.after`
  via the existing `upsertDoctorProfile` service (Option A: server-side hook,
  so an operator account can never exist without its doctor profile).

## Registrations

- **Patient:** name, email, password, optional avatar. `role: "patient"`, no
  doctor document.
- **Doctor / Clinic:** same basics plus `department`, `location`,
  `clinicAffiliation`, `fee`, `qualification`, `registrationNumber`
  (all required; optional `bio`, `profileImage`, `licenseDocumentUrl`).
  Server `before` hook rejects missing/invalid doctor fields with `400` before
  the user is inserted; `after` hook calls `upsertDoctorProfile` with the new
  `user.id`, which sets `isVerified: false` and `isSuspended: false`.
- `admin` still cannot be self-registered; password policy (min 6 + upper +
  lower) still applies. Google signup still defaults to `patient`.
- New doctor profiles stay hidden from `GET /api/doctors` until an admin
  verifies them, but the operator can create slots immediately.

## Smoke checks

1. Client + server `typecheck`, `lint`, `build` pass.
2. Toggle switches between Patient and Doctor forms; doctor-only fields are
   required only in Doctor mode.
3. Sign up a doctor → `user.role === "operator"` and a `doctors` document
   exists for that `userId` with `isVerified: false`; slot creation succeeds.
4. Sign up a patient → `user.role === "patient"`, no doctor document.
5. Doctor signup with missing doctor fields returns `400`; weak password
   rejected; `role: "admin"` still ignored (becomes `patient`).
