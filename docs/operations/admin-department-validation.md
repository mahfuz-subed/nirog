# ADMIN-DEPARTMENT-VALIDATION-FEEDBACK — Field-specific 422 messages

> **Status: Approved 2026-12-26 (owner).**
> Governing rules: `../../AGENTS.md`. No new dependency, no schema change.

## Problem

`POST /api/admin/departments` returned a generic `422 VALIDATION_FAILED`
("Invalid department data") whenever any field failed, so the admin toast
didn't say which field to fix (most commonly a slug containing spaces).

## Scope

- `server/src/modules/department/department.routes.ts` — add readable
  `withMessage` text to `createRules`/`updateRules` and have `checkValidation`
  include the failing field name(s) in the `422` message (first two errors,
  still status `422` / code `VALIDATION_FAILED`, no stack or DB details).
- `client/src/app/dashboard/admin/departments/page.tsx` — add a short helper
  line describing the slug and icon formats under the inputs.

## Smoke checks

1. Server + client `typecheck`, `lint`, `build` pass.
2. `POST /api/admin/departments` with `slug: "bad slug!"` → `422` with a
   message naming `slug` and the allowed characters; toast shows that text.
3. Valid payload still creates the department as before.
