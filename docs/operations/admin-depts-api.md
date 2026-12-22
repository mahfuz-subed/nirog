# ADMIN-DEPTS-API — Admin department management

> **Status: Approved 2026-12-22 (GET + POST + PATCH, all steps together).**
> Governing rules: `../../AGENTS.md`. Contract: `../api-specification.md`.
> Data model: `../database-design.md` §2.6 and §3.

## Scope

Admin-only CRUD for platform departments (FR-32). All three endpoints live in
`server/src/modules/department/` and are mounted at `/api/admin/departments`
behind `attachSession` + `requireRole("admin")` (`401` no session, `403` wrong
role). No DELETE: deactivate a department with `isActive: false` so existing
`doctor.department` slugs keep resolving.

## Data model

Collection `departments`, document shape from `database-design.md` §2.6 plus
`updatedAt` (UTC). Unique index `{ slug: 1 }`, created by
`ensureDepartmentIndexes()` in `server.ts` before `listen()`.

`slug` is normalized to lowercase on create and is **immutable** on update
because `doctor.department` stores the slug (`general-medicine`).

## Endpoints

### `GET /api/admin/departments`
Returns all departments sorted by `name` ascending.
`200` → `{ "data": [ ... ], "meta": { "count": 6 } }`

### `POST /api/admin/departments`
Body (all required except `isActive`): `name`, `slug`, `description`, `icon`
(Lucide icon name), `isActive?` (default `true`).
- `slug`: letters/digits/hyphens, normalized to lowercase (e.g. `General-Medicine` → `general-medicine`).
- `201` → `{ "data": { "_id": "...", "name": "Cardiology", "slug": "cardiology", "description": "...", "icon": "heart-pulse", "isActive": true, "createdAt": "...", "updatedAt": "..." } }`
- `409 DEPARTMENT_EXISTS` when the slug is already taken.
- `422 VALIDATION_FAILED` on missing/blank/overlong or malformed fields; unknown body fields are ignored.

### `PATCH /api/admin/departments/:id`
Body: any subset of `name`, `description`, `icon`, `isActive`. `slug` is ignored
if sent; at least one allowed field is required.
- `200` → `{ "data": { ...updated document... } }` with refreshed `updatedAt`.
- `404 DEPARTMENT_NOT_FOUND` when the id does not exist.
- `422 VALIDATION_FAILED` on invalid Mongo id, invalid field values, or empty update.

Duplicate-slug errors are caught in the department service and mapped to
`409 DEPARTMENT_EXISTS`, never the central `SLOT_CONFLICT` handler.

## Smoke checks

1. `typecheck`, `lint`, `build` pass in `server/`.
2. Unauthenticated `GET/POST/PATCH /api/admin/departments` → `401`; patient/operator → `403`.
3. Admin `GET` → `200` with `{ data, meta }`.
4. Admin `POST` valid → `201`; same slug again → `409 DEPARTMENT_EXISTS`.
5. Admin `PATCH` valid (including `isActive: false`) → `200`, `updatedAt` changes; unknown id → `404`; empty body or `slug` only → `422`.
6. Atlas shows unique `slug_1` index on `departments`.
