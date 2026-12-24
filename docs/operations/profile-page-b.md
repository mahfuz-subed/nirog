# PROFILE-PAGE-b — Avatar upload UI

> **Status: Approved 2026-12-24 (user requested now).**
> Governing rules: `../../AGENTS.md`. Server endpoint:
> `../operations/profile-api-b.md`. Requirements: FR-21, AC-25.
> `PROFILE-PAGE-a` provides the `/profile` page and form.

## Scope

Client-only addition to `client/src/app/profile/page.tsx` and
`client/src/api/profile.ts`. No new dependency (uses shadcn `Button`, `Card`,
`next/image`, and the existing `sonner` toasts; `i.ibb.co` is already
allow-listed in `client/next.config.ts`).

## API client addition (`client/src/api/profile.ts`)

`uploadAvatar(file: File): Promise<UserProfile>` → `POST /api/profile/avatar`
with `credentials: "include"`, `Content-Type: file.type`, and `file` as the raw
body; throws `Error` with `error.message` on failure.

## Screen behavior

- Avatar card above the personal info form: shows `next/image` for `user.image`
  (`i.ibb.co`), or an initials fallback when no image is set.
- Hidden file input (`accept="image/*"`) triggered by an "Upload photo"
  button; client checks `file.type.startsWith("image/")` and size ≤2 MB before
  sending (matching the server), with a Sonner error toast otherwise.
- On success: local preview updates to the returned `UserProfile.image` and a
  Sonner success toast appears. On failure: Sonner error toast with the server
  message; current avatar is unchanged.
- No `alert()` / `confirm()` / `prompt()`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Signed-in `/profile` shows avatar preview + "Upload photo" control.
3. Oversized/non-image file → client-side Sonner error, no request.
4. Valid image → calls `POST /api/profile/avatar`; success updates preview or
   error surfaces server message (ImgBB currently returns code 103 for the
   owner's key, so the error path is what's live-verifiable now).
