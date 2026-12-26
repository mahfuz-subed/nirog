# DEPT-PUBLIC-CATALOG — Public departments from MongoDB

> **Status: Approved 2026-12-26 (owner, "go do all").**
> Governing rules: `../../AGENTS.md`. No new dependency, no schema change.

## Problem

Admin-created departments were stored in MongoDB but never shown publicly:
`client/src/app/departments/page.tsx` and
`client/src/components/departments-section.tsx` used hardcoded arrays, and
`GET /api/admin/departments` was admin-only.

## Scope

- `server/src/modules/department/` — add `listActiveDepartments()` and
  `listActiveDepartmentsHandler`, export `publicDepartmentRoutes` (`GET /`
  → active departments only, no session), keep the admin router guarded.
- `server/src/app.ts` — mount `/api/departments` with `publicDepartmentRoutes`.
- `client/src/api/departments.ts` — `listPublicDepartments()`.
- `client/src/app/departments/page.tsx` and
  `client/src/components/departments-section.tsx` — load from the public API
  with loading/empty/error states.
- `client/src/components/department-card.tsx` — `image`, `imageAlt`, and
  `index` become optional; departments without a curated photo get a calm
  emerald tile with a stethoscope icon instead of a fake stock photo.

## Contract

`GET /api/departments` → `200 { "data": [ { _id, name, slug, description,
icon, isActive, createdAt, updatedAt } ], "meta": { "count": n } }`. Only
`isActive: true` departments, sorted by `name` ascending. No auth required.

Home keeps curated photos for the six known slugs; newly created departments
reuse the same card shape with the fallback visual.

## Smoke checks

1. Server + client `typecheck`, `lint`, `build` pass.
2. `GET /api/departments` (unauthenticated) → `200` with active departments;
   inactive ones excluded.
3. Creating a department as admin makes it appear on `/departments` and `/`;
   deactivating it hides it from both.
