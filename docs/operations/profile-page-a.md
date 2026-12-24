# PROFILE-PAGE-a — Profile form

> **Status: Approved 2026-12-24 (split batch, step 8).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §1.
> Requirements: FR-21, AC-25. Server endpoint: `../operations/profile-api-a.md`.
> Avatar upload UI is `PROFILE-PAGE-b`.

## Scope

Client-only canonical profile page `client/src/app/profile/page.tsx` plus
`client/src/api/profile.ts`. No new dependency, no server changes. Uses
`useAuthGuard(["patient", "operator", "admin"])` (any signed-in role),
`useSession()` for prefilling, shadcn `Input`/`Textarea`/`Button`/`Card`, and
Sonner toasts (never `alert()` / `confirm()`). `client/src/api/auth.ts`
mirrors the server's new `phone`/`bio` `additionalFields` declarations so the
session user type includes them.

## API client (`client/src/api/profile.ts`)

- `UserProfile` mirrors `UserProfileView` (`_id`, `name`, `email`, `image`,
  `phone`, `bio`, `role`) with `_id: string`.
- `updateProfile(input: { name?, bio?, phone? }): Promise<UserProfile>` →
  `PATCH /api/profile` with `credentials: "include"` and `error.message`
  surfaced on failure.

## Screen behavior

- Renders the form only once the session has loaded, keyed on `user.id` so
  initial values come from props without a `setState`-in-effect pattern.
- Fields: full name (required, 1–80), phone (0–30; blank clears), bio
  (0–500; blank clears). Submit calls `updateProfile` with all three fields,
  shows a Sonner success toast, and shows the server error via toast on failure.
- Read-only email display and a link back to the role dashboard.

## Related backlog (rule 14 — no orphan wiring)

The navbar's "Profile Settings" links currently point to
`/dashboard/<role>/profile` (404). Registered as **`PROFILE-LINKS`** in
`ai-handoff.md` §6c: point those links to `/profile`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Logged-out `/profile` → `/login?callbackUrl=…`.
3. Signed-in user sees prefilled name/phone/bio, can save → Sonner success
   toast, and `PATCH /api/profile` persists the values.
