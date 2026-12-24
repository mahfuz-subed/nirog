# ADMIN-UI-a — Pending-doctor verification screen

> **Status: Approved 2026-12-22 (Part 3, step a of the admin/AI batch).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Server endpoints: `GET /api/admin/doctors/pending`,
> `PATCH /api/admin/doctors/:id/verify` (S-13).

## Scope

Client-only admin screen at `/dashboard/admin/doctors` (FR-30, FR-31) plus a
typed API module `client/src/api/admin.ts`. No new dependency, no server changes.
Uses shadcn primitives, Sonner toasts (never `alert()` / `confirm()`), and the
existing emerald/lime token classes.

## API client (`client/src/api/admin.ts`)

- `PendingDoctor` mirrors the server's `DoctorDocument` fields (`_id: string`,
  `userId: string`, `name`, `department`, `location`, `clinicAffiliation`,
  `qualification`, `registrationNumber`, `fee`, `bio?`, `profileImage?`,
  `licenseDocumentUrl?`, `isVerified`, `isSuspended`, `createdAt`, `updatedAt`).
- `listPendingDoctors(): Promise<PendingDoctor[]>` → `GET /api/admin/doctors/pending`.
- `reviewDoctor(id: string, isVerified: boolean): Promise<PendingDoctor>` →
  `PATCH /api/admin/doctors/:id/verify` with `{ isVerified }`.
- Both send `credentials: "include"` and throw `Error` with the server's
  `error.message` on non-2xx responses.

## Screen behavior

- `"use client"`; loads the queue on mount with `loading`, `error`, and
  "No pending applications" states.
- Each card displays name, qualification, department, location, clinic,
  registration number, fee, and a "View licence document" link when
  `licenseDocumentUrl` exists (`target="_blank" rel="noreferrer"`).
- **Approve** calls `reviewDoctor(id, true)`; **Reject** calls
  `reviewDoctor(id, false)`. On success: Sonner success toast and the card is
  removed from the queue (server-side approval also syncs `user.isVerified`).
  On failure: Sonner error toast with the server message; card stays.
- No client-side role guard (tracked separately as `AUTH-GUARD`); the server
  returns `401`/`403` if a non-admin calls the endpoints.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. `/dashboard/admin/doctors` renders with admin session; loading/empty states
   behave correctly; approve/reject calls the right endpoint and shows a toast.
3. Unauthenticated API calls still return `401` (server unchanged).
