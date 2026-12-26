# AI-API — Gemini health assistant endpoint

> **Status: Approved 2026-12-23 (Part 4 of the admin/AI batch; `@google/genai`
> install approved by owner).**
> Governing rules: `../../AGENTS.md`. Decisions: ADR-001…ADR-004, decision 13
> (Gemini / Google AI Studio). Requirements: `../PRD.md` FR-39…FR-41, BR-09,
> AC-23. Contract: `../api-specification.md`.

## Dependency justification

- **Problem:** Gemini / Google AI Studio needs an HTTP client with signed
  structured-generation support and typed response schemas.
- **Why existing tools fail:** No HTTP client or AI SDK exists in `server/`;
  hand-rolling Gemini REST calls would duplicate auth, streaming, and schema
  handling.
- **Footprint:** one server-only dependency, `@google/genai` pinned to an exact
  version in `server/package.json` and `server/package-lock.json`.
- **Reuse:** all provider code stays in `modules/ai/`; the rest of the server
  never imports the SDK. No client-side key or SDK.

## Scope

`POST /api/ai/chat` in `server/src/modules/ai/` (`ai.service.ts`,
`ai.controller.ts`, `ai.routes.ts` — no DB collection or empty model file),
mounted at `/api/ai` behind `attachSession` + `requireRole("patient")`.
`AI_API_KEY` (already in `env.ts` / `.env.example`) is optional at startup,
matching `STRIPE_SECRET_KEY`; missing key yields `500 AI_NOT_CONFIGURED` at
request time. `AI_PROVIDER=gemini` is an informational label only (no provider
branching in v1); `AI_MODEL` is **required** and selects the Gemini model — no
built-in default or fallback model (owner decision 2026-12-26). Missing
`AI_API_KEY` or `AI_MODEL` yields `500 AI_NOT_CONFIGURED`. No client UI in this
operation.

## Contract

- Request: `{ "message": "<symptoms or health question, 1–1000 chars>" }`.
  `401 AUTH_REQUIRED` without session; `403 ROLE_FORBIDDEN` for non-patient;
  `422 VALIDATION_FAILED` for missing/blank/overlong/non-string message.
- `200` → `{ "data": { "guidance": "...", "suggestedDepartment": "cardiology",
  "specialists": [ ... ], "disclaimer": "..." } }`.
- `suggestedDepartment` is constrained to the six FR-12 slugs:
  `cardiology`, `neurology`, `pediatrics`, `dermatology`, `orthopedics`,
  `general-medicine`.
- `specialists` are **read from our own `doctors` collection** (verified,
  non-suspended, matching `suggestedDepartment`, max 3, sorted by rating
  descending then name) — never invented by the model. Shape matches
  `DoctorSummary`: `_id`, `name`, `department`, `location`,
  `clinicAffiliation`, `fee`, `rating?`, `qualification`, `registrationNumber`,
  `profileImage?`.
- `guidance` is initial triage guidance only: no definitive diagnosis, no
  prescription, and no claim to replace a clinician (BR-09). Gemini is asked
  for JSON with `responseMimeType: "application/json"` and a response schema
  containing `guidance` + `suggestedDepartment`; invalid model output yields
  `500 AI_RESPONSE_INVALID` with a generic message.
- `disclaimer` is a fixed server-side sentence returned on **every** reply,
  even on fallback suggestions, so the UI can never omit it.
- Provider failures return `500` with a generic client message and the cause
  logged server-side: `AI_UNAVAILABLE` ("AI assistant is temporarily
  unavailable") for other Gemini errors, and `AI_RATE_LIMITED` ("The AI
  assistant has reached its free usage limit for now — please try again shortly
  or browse specialists directly.") when Gemini returns `429` /
  `RESOURCE_EXHAUSTED` (owner decision 2026-12-26). The client shows
  `error.message` via Sonner without any client-side change.

## Smoke checks

1. `typecheck`, `lint`, `build` pass in `server/`; `@google/genai` pinned exactly.
2. Unauthenticated → `401`; admin/operator → `403`; blank or >1000-char message → `422`.
3. With `AI_API_KEY` and `AI_MODEL` set and a patient session, a symptom
   message returns `200` with `guidance`, a valid `suggestedDepartment`, real
   `specialists`, and the fixed `disclaimer`.
4. Without `AI_API_KEY` or `AI_MODEL`, a patient request returns
   `500 AI_NOT_CONFIGURED` (generic message, no stack/key details).
