# AUTH-GUARD-c — Honor `callbackUrl` on login and register

> **Status: Approved 2026-12-24 (orphan follow-up from AUTH-GUARD-a/b).**
> Governing rules: `../../AGENTS.md`. Registered in `../ai-handoff.md` §6c.

## Scope

Client-only change to `/login` and `/register` plus one exported helper in
`client/src/hooks/use-auth-guard.ts`. No new dependency, no server changes.
Completes the redirect flow started by `AUTH-GUARD-a/b`.

## `safeCallbackUrl(value: string | null): string | null`

Exported from `client/src/hooks/use-auth-guard.ts`:
- Accepts only same-origin relative paths starting with `/` (may include query).
- Rejects `//`, `/\`, `/login*`, and `/register*` to prevent open redirects and
  redirect loops.
- Returns `null` when invalid or absent, so callers fall back to the role
  dashboard via `dashboardForRole()`.

## Screen behavior

- Both pages read `useSearchParams().get("callbackUrl")` inside a `<Suspense>`
  boundary (required by Next.js 16 for static pages).
- On `/login`, email sign-in and Google `signIn.social` use
  `safeCallbackUrl(...) ?? dashboardForRole(role)` as the destination.
- On `/register`, **sign-up always goes to `dashboardForRole(role)`** (email and
  Google → `/dashboard/patient`), ignoring `callbackUrl` — owner decision
  2026-12-24: no assignment doc requires sending new users to `/profile`.
  `callbackUrl` is still preserved on the "Log in" cross-link so a visitor who
  switches to login can return to their original page.
- The "Create an account" / "Log in" cross-link preserves `callbackUrl` so
  switching between the two pages doesn't lose the intended destination.
- If a user logs into a role that cannot access the callback path, the
  `AUTH-GUARD-b` layout still redirects them to their own dashboard, and the
  server's `401`/`403` guards remain authoritative.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Logged-out visit to `/dashboard/admin/users` → `/login?callbackUrl=…`;
   admin sign-in → `/dashboard/admin/users`.
3. `/login?callbackUrl=https://evil.example` → falls back to role dashboard
   (no external redirect).
4. Cross-link `/login?callbackUrl=…` → `/register?callbackUrl=…` preserves it.
