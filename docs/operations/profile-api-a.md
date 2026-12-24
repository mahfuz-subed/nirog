# PROFILE-API-a — `PATCH /api/profile`

> **Status: Approved 2026-12-24 (split batch, step 6).**
> Governing rules: `../../AGENTS.md`. Data model: `../database-design.md` §2.1.
> Requirements: FR-21 (personal info, bio, phone). `PROFILE-API-b` (ImgBB
> avatar) is a separate operation.

## Scope

Authenticated profile update for any role, in a new `server/src/modules/profile/`
three-file module (`profile.service.ts`, `profile.controller.ts`,
`profile.routes.ts` — no collection of its own; `user` is owned by BetterAuth).
`server/src/modules/auth/auth.model.ts` declares `phone` and `bio` in
`user.additionalFields` with `input: false` so they are part of the session user
shape (already documented in `database-design.md` §2.1). `app.ts` mounts
`profileRoutes` at `/api/profile`.

## Contract

`PATCH /api/profile` behind `attachSession` (no role restriction).
- Body (all optional, at least one expected): `name` (1–80 chars),
  `bio` (0–500 chars; empty clears it), `phone` (0–30 chars; empty clears it).
  Unknown fields ignored; `userId` always derived from `res.locals.user`.
- `401 AUTH_REQUIRED` without a session.
- `422 VALIDATION_FAILED` on invalid field types/lengths or blank `name`.
- `404 USER_NOT_FOUND` if the session's user record is missing.
- `200` → `{ "data": { "_id", "name", "email", "image", "phone", "bio", "role" } }`
  with `_id` as a 24-character hex string.

## Smoke checks

1. `typecheck`, `lint`, `build` pass in `server/`.
2. Unauthenticated → `401`; invalid body (blank `name`, overlong `bio`,
   non-string `phone`) → `422`.
3. Patient, operator, and admin sessions can update `name`/`bio`/`phone` →
   `200` with only allow-listed fields; unknown fields (e.g. `role`) ignored.
