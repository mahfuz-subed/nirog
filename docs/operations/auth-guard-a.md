# AUTH-GUARD-a — Client route-guard hook

> **Status: Approved 2026-12-24 (split batch, step 1).**
> Governing rules: `../../AGENTS.md`. Persistence requirement: `../AGENTS.md` §5
> ("refreshing a private route must keep the auth state").
> Applying the hook to dashboard routes is `AUTH-GUARD-b`.

## Scope

One reusable client hook `client/src/hooks/use-auth-guard.ts`, no new dependency.
It reads BetterAuth's client session through `useSession()` from
`client/src/api/session.ts` and redirects via `next/navigation`'s `useRouter`.
No route is modified in this operation.

## Contract

`useAuthGuard(allowedRoles: readonly AllowedRole[]): { isAllowed: boolean; isPending: boolean }`
where `AllowedRole = "patient" | "operator" | "admin"`.

- While `isPending` (session still loading), returns `isAllowed: false`,
  `isPending: true`, and performs **no** redirect — so a hard refresh of a
  private route keeps the session instead of flashing a redirect.
- No session or session error → `router.replace("/login?callbackUrl=<encoded current path + query>")`.
- Session present but role not in `allowedRoles` →
  `router.replace("/dashboard/<user's own role>")` (e.g. patient visiting an
  admin page lands on `/dashboard/patient`).
- Otherwise returns `isAllowed: true`, `isPending: false`.
- `allowedRoles` is compared by a string key so inline arrays don't re-trigger
  the redirect effect on every render.

## Related backlog (rule 14 — no orphan wiring)

`/login` currently ignores `callbackUrl` and always redirects to the user's
role dashboard after sign-in. Registered as **`AUTH-GUARD-c`** in
`ai-handoff.md` §6c: honor `callbackUrl` on `/login` and `/register`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass; no unused/dead code beyond the
   hook awaiting `AUTH-GUARD-b` (tracked in §6c).
2. `AUTH-GUARD-b` applies the hook to dashboard routes and verifies: logged-out
   refresh → `/login`, wrong role → own dashboard, correct role → page renders.
