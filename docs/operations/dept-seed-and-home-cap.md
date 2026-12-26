# DEPT-SEED-AND-HOME-CAP — Seed 6 base departments, cap home to 6

> **Status: Approved 2026-12-26 (owner).**
> Governing rules: `../../AGENTS.md`. No new dependency, no schema change.

## Problem

When public department pages moved to MongoDB (`DEPT-PUBLIC-CATALOG`), the six
original departments only existed in the removed hardcoded arrays. Public
`/departments` and `/` showed only admin-created departments.

## Scope

- `server/src/db/seed.ts` — idempotently upsert the 6 base departments
  (`cardiology`, `neurology`, `pediatrics`, `dermatology`, `orthopedics`,
  `general-medicine`) with their original descriptions and Lucide icon names,
  `isActive: true`, plus `ensureDepartmentIndexes()`.
- `client/src/components/departments-section.tsx` — cap the home grid at the
  first 6 active departments (`.slice(0, 6)`); `/departments` continues to list
  all active departments, including admin-created ones.
- Existing admin-created departments are never deleted or overwritten.

## Smoke checks

1. Server + client `typecheck`, `lint`, `build` pass.
2. After seeding via the admin account, `GET /api/departments` returns the 6
   base departments plus any admin-created ones; duplicate slugs are skipped.
3. `/departments` shows all active departments; `/` shows exactly 6 cards.
