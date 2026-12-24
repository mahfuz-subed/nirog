# ADMIN-UI-b — Admin users/roles screen

> **Status: Approved 2026-12-22 (Part 3, step b of the admin/AI batch).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Server endpoints: `GET /api/admin/users`,
> `PATCH /api/admin/users/:id/role`, `PATCH /api/admin/users/:id/suspend`
> (ADMIN-USERS-API-a/b/c).

## Scope

Client-only admin screen at `/dashboard/admin/users` (FR-31) plus additions to
`client/src/api/admin.ts`. No new dependency, no server changes. Uses shadcn
primitives, Sonner toasts (never `alert()` / `confirm()`), and existing
emerald/lime token classes.

## API client additions (`client/src/api/admin.ts`)

- `UserRole = "patient" | "operator" | "admin"`; `AdminUser` mirrors the
  server's `AdminUserView` (`_id: string`, `name`, `email`, `role`,
  `isVerified`, `isSuspended`, `createdAt: string | null`).
- `listAdminUsers()` → `GET /api/admin/users` returning
  `{ data: AdminUser[], meta: { total, counts } }`.
- `setUserRole(id, role)` → `PATCH /api/admin/users/:id/role` with `{ role }`.
- `setUserSuspended(id, isSuspended)` → `PATCH /api/admin/users/:id/suspend`
  with `{ isSuspended }`.
- All send `credentials: "include"` and surface `error.message` on failure.

## Screen behavior

- `"use client"`; loads users on mount with `loading`, `error`, and empty states.
- Summary cards show `meta.counts` (patient / operator / admin) and total.
- Each user card shows name, email, verification and suspension badges, a
  shadcn `Select` for role, and a Suspend / Reactivate button.
- Controls on the signed-in admin's own row are disabled (server also returns
  `403 SELF_ROLE_CHANGE` / `403 SELF_SUSPEND` if attempted).
- On success: Sonner success toast and reload of the list so role counts stay in
  sync. On failure: Sonner error toast with the server message.
- No client-side role guard (tracked as `AUTH-GUARD`); the server enforces
  `401`/`403`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. `/dashboard/admin/users` renders with admin session; role counts and user
   rows appear; unauthenticated API calls still return `401`.
3. Role change and suspend/reactivate actions call the correct endpoints and
   show Sonner feedback (self-row disabled).
