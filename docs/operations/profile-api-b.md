# PROFILE-API-b — `POST /api/profile/avatar` (ImgBB)

> **Status: Approved 2026-12-24 (split batch, step 7; owner added
> `IMGBB_API_KEY`).**
> Governing rules: `../../AGENTS.md`. Data model: `../database-design.md` §2.1.
> Requirements: FR-21, AC-25. `PROFILE-API-a` provides the profile view.

## Scope

Avatar upload for any authenticated role, added to the existing
`server/src/modules/profile/` module. No new dependency: image bytes are read
with `express.raw` already in Express, and the ImgBB call uses Node's built-in
`fetch` + `FormData`. `IMGBB_API_KEY` stays server-side in `env.ts`.

## Contract

`POST /api/profile/avatar` behind `attachSession`.
- Request: raw image body (`Content-Type: image/*`), max **2 MB**. The browser
  sends the `File` directly as the body; no multipart parser is needed.
- `401 AUTH_REQUIRED` without a session.
- `422 VALIDATION_FAILED` for non-image content type, empty body, or >2 MB.
- `500 PROFILE_IMAGE_NOT_CONFIGURED` when `IMGBB_API_KEY` is blank (same
  optional-key pattern as Stripe / Gemini).
- `500 IMAGE_UPLOAD_FAILED` when ImgBB rejects the upload or returns no URL
  (generic message, no provider/key details).
- `200` → `{ "data": { ...allow-listed profile view with updated "image"... } }`.
  The previous `user.image` is replaced with the ImgBB URL.

## Smoke checks

1. `typecheck`, `lint`, `build` pass in `server/`.
2. Unauthenticated → `401`; non-image / oversized body → `422`.
3. Authenticated valid 1×1 PNG → `200` with an `https://i.ibb.co/...` `image`
   URL; `user.image` updated in MongoDB. Restore demo user's prior `image`
   afterwards. **Status 2026-12-24:** unauth `401`, non-image `422`, >2 MB
   `422`, and error mapping verified. Early tests hit ImgBB error `103`, but a
   real ImgBB URL (`https://i.ibb.co/ccJQD12b/f1f6b70d6ccf.jpg`) was later
   stored on `hadia@example.com`, confirming the key/account works. Broken
   avatar rendering was a separate Next.js `/_next/image` upstream timeout,
   fixed by `unoptimized` (FIX-IMGBB-AVATARS).
