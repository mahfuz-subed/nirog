# UI-CHAT-FOCUS — Composer-first AI Health Assistant

> **Status: Approved 2026-12-25 (owner, "do all together").**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

`client/src/app/ai-assistant/page.tsx` — layout/styling only. API calls,
patient-only access guard, suggested department, specialist links, and the
medical disclaimer are unchanged.

## Visual rules

- Full-viewport `relative isolate` main with `AmbientSurface` and the
  transparent navbar from `UI-AUTH-SURFACE`.
- **Empty state:** one centered greeting, a short hint, and a single wide
  translucent composer (`rounded-2xl border border-white/15 bg-white/10
  backdrop-blur-lg`) with a dark circular send button (`ArrowUp`). Most of the
  screen stays empty so sending a message is the obvious action.
- The medical safety notice remains visible but quiet as a small caption under
  the composer (required by FR-41); the top banner, long introductory copy,
  and character counter are removed.
- **Conversation state:** messages scroll above a sticky bottom composer.
  User messages are right-aligned translucent bubbles; assistant messages are
  left-aligned dark glass bubbles with the department badge, specialist links,
  and per-message disclaimer. Focus stays on the send box.
- Patient-only guard keeps its message and links, restyled for the dark surface.

## Smoke checks

1. `typecheck`, `lint`, `build` pass.
2. `/ai-assistant` empty state shows the centered composer and quiet disclaimer;
   sending a message appends the user bubble and assistant response; a
   non-patient account still sees the patient-only guard.
