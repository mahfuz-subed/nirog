# UI-CHAT-FOCUS — Composer-first AI Health Assistant (light theme)

> **Status: Approved 2026-12-25; revised to transparent/light 2026-12-26.**
> Governing rules: `../../AGENTS.md`. No new dependency, no server change.

## Scope

`client/src/app/ai-assistant/page.tsx` — layout/styling only. API calls,
patient-only access guard, suggested department, specialist links, and the
medical disclaimer are unchanged.

## Visual rules

- Full-viewport `relative isolate` main with the light `AmbientSurface` and the
  standard light navbar.
- **Empty state:** one centered greeting, a short hint, and a single wide
  transparent composer (`rounded-2xl border border-white/70 bg-white/40
  backdrop-blur-md`) with an emerald circular send button (`ArrowUp`). Most of
  the screen stays empty so sending a message is the obvious action.
- The medical safety notice remains visible but quiet as a small caption under
  the composer (required by FR-41); the top banner, long introductory copy,
  and character counter are removed.
- **Conversation state:** messages scroll above a sticky bottom composer. User
  and assistant messages are translucent light bubbles with dark ink; focus
  stays on the send box. Patient-only guard is restyled to match.

## Smoke checks

1. `typecheck`, `lint`, `build` pass.
2. `/ai-assistant` empty state shows the centered composer and quiet disclaimer;
   sending a message appends the user bubble and assistant response; a
   non-patient account still sees the patient-only guard.
