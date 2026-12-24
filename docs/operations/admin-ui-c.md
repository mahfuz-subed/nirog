# ADMIN-UI-c — Admin departments, bookings, and transactions screens

> **Status: Approved 2026-12-22 (Part 3, step c of the admin/AI batch; all 3
> screens together by owner decision).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Server endpoints: `GET/POST/PATCH /api/admin/departments`,
> `GET /api/admin/bookings`, `GET /api/admin/transactions`.

## Scope

Client-only admin screens at `/dashboard/admin/departments`,
`/dashboard/admin/bookings`, and `/dashboard/admin/transactions` (FR-32, FR-34,
FR-35), plus typed additions to `client/src/api/admin.ts`. No new dependency,
no server changes. Uses shadcn primitives, Sonner toasts (never
`alert()` / `confirm()`), and existing emerald/lime token classes.

## API client additions (`client/src/api/admin.ts`)

- `Department` (`_id`, `name`, `slug`, `description`, `icon`, `isActive`,
  `createdAt`, `updatedAt`) with `listDepartments()`,
  `createDepartment(input)`, `updateDepartment(id, input)`.
- `AdminBooking` with `listAdminBookings()` → `{ data, meta }`.
- `AdminTransaction` with `listAdminTransactions()` →
  `{ data, meta: { count, paidCount, paidTotal } }`.
- All send `credentials: "include"` and surface `error.message` on failure.

## Screen behavior

### `/dashboard/admin/departments`
- Loads all departments on mount; `loading`, `error`, and empty states.
- Create form (name, slug, description, Lucide icon name) posts
  `createDepartment`; on success toast and reload, on failure toast with server
  message (e.g. `409 DEPARTMENT_EXISTS`).
- Each row shows name, slug, description, icon, active badge, an inline edit
  panel (name, description, icon) with Save/Cancel, and an
  Activate/Deactivate toggle calling `updateDepartment`. `slug` is never sent
  on PATCH (immutable on the server).

### `/dashboard/admin/bookings`
- Read-only list of all appointments, newest first, showing booking reference,
  patient name/email, doctor name, date/time, fee, mode, status badge, and
  payment status badge. Empty/loading/error states.

### `/dashboard/admin/transactions`
- Summary cards from `meta` (`count`, `paidCount`, `paidTotal` in BDT).
- Read-only list showing transaction id, booking reference, patient
  name/email, gateway, amount, payment status badge, and paid/created date.

No client-side role guard (tracked as `AUTH-GUARD`); the server enforces
`401`/`403`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. All three routes return `200` with their headings.
3. Unauthenticated calls to the three GET endpoints return `401`; admin calls
   return `200`.
4. Department create/duplicate/toggle active calls match `admin-depts-api.md`.
