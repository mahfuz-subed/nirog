# SLOT-CREATE-ERROR-TOAST — Clear failure message when creating a slot

> **Status: Approved 2026-12-26 (owner, "fix the toast").**
> Governing rules: `../../AGENTS.md`. Client-only change; no new dependency.

## Scope

`client/src/app/dashboard/operator/slots/page.tsx` only.

## Change

`handleCreate` now shows `Could not create slot: <reason>` on failure instead of
displaying the raw API/HTML error text (which could be a generic
"Unable to complete the request" or "Route not found" with no context). Update
and delete toasts are unchanged.

The prefix also makes 404 diagnostics clear: "Route not found" means the
request reached Express without a matching route; "Unable to complete the
request" means the response was not JSON (typically a Next.js 404 HTML page,
i.e. the `/api/*` rewrite did not run).

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Failing slot creation shows a toast beginning with "Could not create slot:".
