# Documentation Index

This directory is the single source of truth for project documentation.
`AGENTS.md` at the repository root defines the rules for how this directory is
used. Documentation is written **before** the code it describes and updated in
the **same change** as that code.

## Current status

Nirog — documentation + client app shell, OP-001…OP-008 complete (synced 2026-12-17).
**One Git repository at the root** holds `AGENTS.md`, this `docs/` tree, and the
`client/` and `server/` packages with installed dependencies, lockfiles and
pinned versions. The client has a layout with fonts, Navbar/Footer and a hero
with search bar; the server has its env config module (S-01). The owner makes all commits. Docs added: PRD + scope
(OP-001), database design (OP-002), architecture (OP-003), UI/UX plan (OP-004).
Remaining planning documents below are created **as work begins** — do not
generate them all at once or fill them with placeholders.

## Documents

| Document | Status | Purpose |
| --- | --- | --- |
| `../README.md` | Created (2026-12-26) | Repository README: summary, live URLs, test credentials, local setup, key features. |
| `../AGENTS.md` | Created | Governing rules: purpose, stack, architecture, docs, security scope, anti-overengineering, incremental protocol. |
| `README.md` | Created | This index. |
| `adr/` | Created | Architecture Decision Records; see `adr/README.md`. |
| `ai-handoff.md` | Created | Orientation for incoming agents: stage, decisions, open items, next operation, constraints. Not a decision record. |
| `partial-tasks-todo.md` | Created (2026-12-25) | Checklist of partial / strict-assignment-match items with owner-decision flags. |
| `commands/prepare-question.md` | Created | Paste-ready command to prepare compact code context for another LLM explanation. Not a decision record. |
| `PRD.md` | Draft for review (OP-001) | Product requirements with stable FR / NFR / BR / AC IDs. |
| `project-scope.md` | Draft for review (OP-001) | MVP, optional features, out-of-scope, priorities, ambiguity register. |
| `user-flows.md` | Planned | User stories by role, main and alternative flows, failure scenarios. |
| `architecture.md` | Created (OP-003) | System shape, module boundaries, request flows, auth placement, integrations, deployment. |
| `database-design.md` | Created (OP-002) | Collections, fields, indexes, date model, aggregation shape, open design decisions. |
| `api-specification.md` | Created (DOC-01) | REST contract, envelopes, error codes, implemented vs planned endpoints. |
| `ui-ux-plan.md` | Created (OP-004) | Sitemap, page inventory, wireframes, component inventory, emerald/lime design system. |
| `development-roadmap.md` | Planned | Epics, task map, order, sprints, milestones. |
| `implementation-backlog.md` | Planned | Task IDs, dependencies, effort, outcomes, completion criteria, testing. |
| `requirements-traceability.md` | Planned | Requirement → task → test cross-reference. |
| `getting-started.md` | Planned | Prerequisites, setup, run, build commands. No invented commands. |
| `testing.md` | Created (2026-12-25) | Role-by-role manual test flows (Mermaid flowchart + ordered checklists) covering every feature. |

Per-operation specs are created one at a time as each operation is approved:
- `operations/admin-depts-api.md` — ADMIN-DEPTS-API (GET/POST/PATCH admin departments).
- `operations/admin-bookings-api.md` — ADMIN-BOOKINGS-API (admin all-bookings endpoint).
- `operations/admin-tx-api.md` — ADMIN-TX-API (admin transaction audit endpoint).
- `operations/admin-ui-a.md` — ADMIN-UI-a (pending-doctor verification screen).
- `operations/admin-ui-b.md` — ADMIN-UI-b (admin users/roles screen).
- `operations/admin-ui-c.md` — ADMIN-UI-c (departments/bookings/transactions screens).
- `operations/ai-api.md` — AI-API (Gemini chat endpoint + `@google/genai`).
- `operations/ai-ui.md` — AI-UI (AI Health Assistant chat page).
- `operations/auth-guard-a.md` — AUTH-GUARD-a (client route-guard hook).
- `operations/auth-guard-b.md` — AUTH-GUARD-b (guard applied to dashboard layouts).
- `operations/auth-guard-c.md` — AUTH-GUARD-c (honor `callbackUrl` on login/register).
- `operations/dash-routes-a.md` — DASH-ROUTES-a (patient dashboard shell).
- `operations/dash-routes-b.md` — DASH-ROUTES-b (operator dashboard shell).
- `operations/dash-routes-c.md` — DASH-ROUTES-c (admin dashboard shell).
- `operations/profile-page-a.md` — PROFILE-PAGE-a (profile form).
- `operations/profile-page-b.md` — PROFILE-PAGE-b (avatar upload UI).
- `operations/profile-links.md` — PROFILE-LINKS (navbar profile links).
- `operations/signup-avatar-upload.md` — ImgBB photo upload on `/register`.
- `operations/ai-access-ui.md` — AI-ACCESS-UI (patient-only AI UI access).
- `operations/admin-doctor-suspend-ui.md` — ADMIN-DOCTOR-SUSPEND-UI (doctor card suspend toggle).
- `operations/ui-brand-icon.md` — UI-BRAND-ICON (brand mark + X SVG logo).
- `operations/specialty-search.md` — SPECIALTY-SEARCH (partial regex specialty API, filter, hero).
- `operations/deploy-backend-vercel.md` — DEPLOY-a backend (Vercel `vercel.json` + Express handler).
- `operations/ui-navbar-transparent.md` — UI-NAVBAR-TRANSPARENT (transparent navbar + contrast-aware buttons).
- `operations/ui-doctor-card-portrait.md` — UI-DOCTOR-CARD-PORTRAIT (full-bleed portrait specialist card).
- `operations/ui-featured-three-cards.md` — UI-FEATURED-THREE-CARDS (three featured specialists per row).
- `operations/ui-department-cta.md` — UI-DEPARTMENT-CTA (shared white CTA on department cards).
- `operations/ui-hero-full-screen.md` — UI-HERO-FULL-SCREEN (hero photo fills the viewport).
- `operations/ui-auth-surface.md` — UI-AUTH-SURFACE (fixed Nirog ambient surface + navbar wiring).
- `operations/ui-auth-login.md` — UI-AUTH-LOGIN (dark glass login card).
- `operations/ui-auth-register.md` — UI-AUTH-REGISTER (dark glass registration card).
- `operations/ui-chat-focus.md` — UI-CHAT-FOCUS (composer-first AI Health Assistant).
- `operations/slot-create-error-toast.md` — SLOT-CREATE-ERROR-TOAST (clear slot creation failure toast).
- `operations/auth-register-role-forms.md` — AUTH-REGISTER-ROLE-FORMS (Patient/Doctor toggle + doctor profile at signup).
- `operations/auth-suspension-guard.md` — AUTH-SUSPENSION-GUARD (block suspended accounts on all protected routes).
- `operations/admin-department-validation.md` — ADMIN-DEPARTMENT-VALIDATION-FEEDBACK (field-specific 422 messages).
- `operations/dept-public-catalog.md` — DEPT-PUBLIC-CATALOG (public departments from MongoDB).
- `operations/ui-global-transparent-theme.md` — UI-GLOBAL-TRANSPARENT-THEME (site-wide light green wash + transparent surfaces + footer visibility).
- `operations/ui-hero-search-arrival.md` — UI-HERO-SEARCH-ARRIVAL (search bar settles into place on hero load).
- `operations/dept-seed-and-home-cap.md` — DEPT-SEED-AND-HOME-CAP (seed 6 base departments, cap home to 6).
- `operations/navbar-admin-dropdown-link.md` — NAVBAR-ADMIN-DROPDOWN-LINK (role-correct second dropdown link).

## Decision records

See `adr/README.md`. All four ADRs are Accepted: ADR-001 (two packages +
modular server), ADR-002 (native driver + `express-validator`, OP-002),
ADR-003 (BetterAuth only), ADR-004 (role model + verification). No package is
installed until the install operation is approved.

## Open decisions (ask before deciding unilaterally)

| ID | Item | Current handling |
| --- | --- | --- |
| UD-01 | Where BetterAuth is mounted — Express server or Next.js client | **Resolved (OP-003):** Express server, `/api/auth/*`; ADR-003 amended. |
| UD-02 | Data layer: native MongoDB driver vs Mongoose; validation approach | **Resolved (OP-002):** native driver + `express-validator`, ADR-002 Accepted. |
| UD-03 | Payment gateway | **Resolved (2026-12-21): Stripe sandbox.** Swappable module in `modules/payments`. |
| UD-04 | AI provider SDK | **Resolved (2026-12-21): Gemini / Google AI Studio (`@google/genai`).** |
| UD-05 | Component kit and test tooling | **Component kit resolved (2026-12-19): shadcn**; setup tracked as `UI-SHADCN`. Test tooling still open. |
| UD-06 | Exact Node / package versions | **Resolved (OP-006):** exact versions pinned in both manifests + lockfiles. |
| UD-07 | Google OAuth — attempt or document as a gap? | **Resolved (S-06):** enabled; Google signups default to `patient`. |

## How to add a document

1. Keep it short, concrete, and example-driven.
2. Link it from this index in the same change.
3. For architectural choices, use the ADR format: **Context → Options →
   Decision → Trade-offs → Consequences**.
4. If it changes an API contract, data model, security behavior, or user flow,
   get approval before implementing the corresponding code.
5. Never create a placeholder document just to fill this table.
