# AI-ACCESS-UI — Patient-only AI assistant UI access

> **Status: Approved 2026-12-25 (owner decision).**
> Governing rules: `../../AGENTS.md`. Role table: `../PRD.md` §2.
> Contract: `../api-specification.md` §3 (`POST /api/ai/chat` = `patient`).
> Server already returns `403 ROLE_FORBIDDEN` for operator/admin (`AI-API`).

## Scope

Client-only restriction so the UI matches the assignment's patient-only AI
scope. No server change, no new dependency.

## `client/src/components/navbar.tsx`

Derive `visibleLinks` from `useSession().role`: remove `/ai-assistant` for
`operator` and `admin`. Use `visibleLinks` for desktop and mobile nav lists.
Patients and unauthenticated visitors still see the link (FR-08 public navbar).

## `client/src/app/ai-assistant/page.tsx`

Role-aware fallback before rendering the chat form:
- Session still loading (`isPending`) → loading text.
- `operator` / `admin` → "AI Health Assistant is available to patient accounts"
  with a link to their own dashboard; form and input are not rendered.
- No session → "Log in as a patient to use the AI Health Assistant" with a
  link to `/login?callbackUrl=%2Fai-assistant`; form and input are not rendered.
- `patient` → existing chat form and medical disclaimer as before.

The medical safety disclaimer remains visible in all states.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. Operator/admin navbar (desktop + mobile) has no `/ai-assistant` link;
   direct `/ai-assistant` visit shows the fallback panel, not the form.
3. Patient navbar shows the link and `/ai-assistant` renders the chat form.
4. Guest navbar shows the link and `/ai-assistant` shows the login prompt.
