# AI-UI — AI Health Assistant chat page

> **Status: Approved 2026-12-23 (Part 5 of the admin/AI batch).**
> Governing rules: `../../AGENTS.md`. UX: `../ui-ux-plan.md` §4 ("AI assistant").
> Server endpoint: `POST /api/ai/chat` (`docs/operations/ai-api.md`).
> Requirements: FR-39…FR-41, BR-09, AC-23.

## Scope

Client-only chat interface at `/ai-assistant` (navbar link target) plus
`client/src/api/ai.ts`. Uses shadcn `Card`/`Button`/`Textarea`, Sonner toasts
(never `alert()` / `confirm()`), and existing emerald/lime token classes.
No new dependency, no server changes.

## API client (`client/src/api/ai.ts`)

- `AiSpecialist` matches `DoctorSummary` (`_id`, `name`, `department`,
  `location`, `clinicAffiliation`, `fee`, `rating?`, `qualification`,
  `registrationNumber`, `profileImage?`).
- `AiChatResult` = `{ guidance, suggestedDepartment, specialists, disclaimer }`.
- `sendChatMessage(message)` → `POST /api/ai/chat` with
  `credentials: "include"`, throwing `Error` with `error.message` on failure.

## Screen behavior

- `"use client"`; heading "Nirog AI Health Assistant" and a short explanation.
- A permanent medical safety disclaimer banner is visible on the page even
  before the first reply, and every assistant reply also displays the
  `disclaimer` returned by the server (BR-09, FR-41).
- Transcript (`role="log"`, `aria-live="polite"`) shows user messages and
  assistant replies with: triage `guidance`, human-readable suggested
  department label, up to 3 specialist links to `/doctors/:id` (name,
  qualification, location, fee), and the disclaimer.
- Form with shadcn `Textarea` (max 1000 characters, matching server validation)
  and `Send` button; disabled while the request is in flight or input is blank.
- Errors surface via Sonner toast; the user's message stays so they can retry.
- No client-side role guard (`AUTH-GUARD` tracked separately); server enforces
  `401`/`403`.

## Smoke checks

1. Client `typecheck`, `lint`, `build` pass.
2. `/ai-assistant` returns `200` with the heading and disclaimer banner.
3. Unauthenticated `POST /api/ai/chat` → `401`; patient with `AI_API_KEY`
   configured returns `{ guidance, suggestedDepartment, specialists, disclaimer }`.
