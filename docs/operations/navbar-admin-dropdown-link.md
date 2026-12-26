# NAVBAR-ADMIN-DROPDOWN-LINK — Role-correct second dropdown link

> **Status: Approved 2026-12-26 (owner).**
> Governing rules: `../../AGENTS.md`. Client-only change; no new dependency.

## Problem

The navbar avatar dropdown had only two branches for its second link
(`operator` → Schedule Queue, everyone else → My Appointments). An account
promoted from patient to admin saw "My Appointments", which pointed at the
patient dashboard and was bounced by the patient route guard.

## Scope

`client/src/components/navbar.tsx` only.

## Change

- `listPath` and `listLabel` now cover all three roles:
  - `patient` → "My Appointments" (`/dashboard/patient/appointments`)
  - `operator` → "Schedule Queue" (`/dashboard/operator/patients`)
  - `admin` → "All Bookings" (`/dashboard/admin/bookings`)
- Both the desktop dropdown and the mobile menu use `listLabel` instead of
  repeating the two-way ternary.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Admin avatar dropdown shows Dashboard + All Bookings (no "My Appointments");
   patient and operator dropdowns still show their correct second link.
