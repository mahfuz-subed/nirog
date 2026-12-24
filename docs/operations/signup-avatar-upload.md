# SIGNUP-AVATAR-UPLOAD — ImgBB photo upload on `/register`

> **Status: Approved 2026-12-24 (all 3 parts together).**
> Governing rules: `../../AGENTS.md`. Reuses `uploadAvatarToImgBB()` from
> `../operations/profile-api-b.md`. Requirements: FR-01, FR-21.

## Why a public endpoint

`/register` runs before a BetterAuth session exists, so it cannot call the
authenticated `POST /api/profile/avatar`. Exposing the ImgBB key to the browser
is forbidden (`AGENTS.md` §3.8). Therefore a public upload endpoint returns only
the image URL; the client passes it as `image` to `authClient.signUp.email()`.
No DB write happens at upload time.

## Server: `POST /api/uploads/avatar`

- Public (no session guard), raw `image/*` body ≤2 MB via the same `acceptImage`
  middleware as `profile-api-b` (exported from `profile.routes.ts`).
- `422 VALIDATION_FAILED` for non-image / empty / >2 MB body.
- `500 PROFILE_IMAGE_NOT_CONFIGURED` when `IMGBB_API_KEY` is blank;
  `500 IMAGE_UPLOAD_FAILED` when ImgBB rejects the upload.
- `200` → `{ "data": { "url": "https://i.ibb.co/..." } }`.
- Mounted at `/api/uploads` in `app.ts`; handler in `profile.controller.ts`
  reuses `uploadAvatarToImgBB()` from `profile.service.ts` (no new dependency).

## Client: `/register`

- `client/src/api/profile.ts` adds `uploadPublicAvatar(file)` →
  `POST /api/uploads/avatar` with `Content-Type: file.type` and `file` as body.
- Replaces the "Profile image URL" text input with a hidden file input +
  "Upload photo" shadcn `Button`, preview of the uploaded URL via `next/image`
  (or initials fallback), client-side type/2 MB checks, and Sonner toasts.
- On successful upload, the URL is sent as `image` in
  `authClient.signUp.email()`. If sign-up fails afterwards, the uploaded image
  stays in ImgBB (no cleanup API in the free tier).

## Smoke checks

1. Server and client `typecheck`, `lint`, `build` pass.
2. Unauthenticated `POST /api/uploads/avatar`: non-image → `422`, >2 MB → `422`,
   valid PNG → `200` with `{ data: { url } }` (early tests hit ImgBB code 103;
   a real ImgBB upload URL now exists on `hadia@example.com`; clean
   `500 IMAGE_UPLOAD_FAILED` mapping verified).
3. `/register` shows the photo picker, enforces 2 MB client-side with a Sonner
   toast, and surfaces server upload errors via toast.
