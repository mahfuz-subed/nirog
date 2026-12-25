# ADMIN-DOCTOR-SUSPEND-UI — Suspend/reactivate on doctor verification cards

> **Status: Approved 2026-12-25 (`ADMIN-DOCTOR-SUSPEND-UI` from
> `../partial-tasks-todo.md`).**
> Governing rules: `../../AGENTS.md`. Server endpoint:
> `PATCH /api/admin/users/:id/suspend` (ADMIN-USERS-API-c).

## Scope

Client-only addition to `client/src/app/dashboard/admin/doctors/page.tsx`.
No new dependency, no server changes. Reuses `listAdminUsers()` and
`setUserSuspended()` already in `client/src/api/admin.ts`.

## Why a second read

`GET /api/admin/doctors/pending` returns `DoctorDocument`s, which have
`userId` but no suspension flag (suspension lives on `user.isSuspended`).
The page therefore loads `listAdminUsers()` alongside `listPendingDoctors()`
on mount and maps `user._id → isSuspended` so each card shows the true state.

## Screen behavior

- Each `DoctorReviewCard` gains a **Suspend** / **Reactivate** button calling
  `setUserSuspended(doctor.userId, !isSuspended)` with Sonner success/error
  toast; on success the local suspension map is updated so the label flips.
- Existing Approve / Reject buttons and licence link stay unchanged.
- All buttons on a card are disabled while a request is in flight.
- Self-suspend (if ever applicable) is blocked server-side with `403` and
  surfaced as a Sonner error toast.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Admin `/dashboard/admin/doctors` shows Suspend/Reactivate on each pending
   doctor card; toggling calls `PATCH /api/admin/users/:id/suspend` and flips
   the label with a Sonner toast. Restore test data afterwards.
