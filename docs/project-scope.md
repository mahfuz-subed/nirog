# Project Scope — Nirog (v1)

> **Status: Draft for review (OP-001, 2026-12-17).** Governing rules:
> `../AGENTS.md`. Requirements are in `PRD.md`; this file defines the boundary,
> priorities, dependencies, and cut list. It does not duplicate requirement text.

## 1. MVP (v1 — mandatory assignment scope)

| Area | Included | Requirement IDs |
| --- | --- | --- |
| Foundation | Two packages, server module skeleton, env config, MongoDB connection, seed data, deployment skeleton | ADR-001, NFR-01, NFR-05 |
| Identity | Register/login/logout, role selection, password policy, BetterAuth session, role middleware, private-route refresh | FR-01…FR-07 |
| Public pages | Navbar, footer, home hero + search, featured specialists, department cards, how-it-works, trust metrics, testimonials, all-doctors, about, contact | FR-08…FR-16 |
| Patient | Booking with collision check, appointments with badges, payment history, cancellation, profile + ImgBB, AI chat | FR-17…FR-22, FR-39…FR-41 |
| Operator | Profile + licence docs, slot CRUD with injected identity, patient queue, attendance, status flow, prescriptions, earnings | FR-23…FR-29 |
| Admin | Doctor verification, badges, suspend/reactivate, roles, departments, global analytics, transaction audit, booking oversight | FR-30…FR-35 |
| Payments | Sandbox gateway, callbacks, transaction records | FR-36…FR-38 |
| Four challenges | Aggregation endpoint, compound search + pagination, role middleware, slot collision | FR-42…FR-44 |
| Submission | Both READMEs, test credentials, 32 meaningful commits in one repo (owner-made), live deployment | NFR-06, NFR-07 |

## 2. Credential-dependent / owner decision

These are in the PRD but cannot be finished without external input.

| Item | Status | Needed |
| --- | --- | --- |
| Google OAuth (FR-03) | P1, unresolved | OAuth client ID/secret, or an owner decision to document it as a gap (UD-07). |
| Payment gateway (FR-36) | P0, Stripe sandbox | `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` to be set by owner. |
| AI provider (FR-39) | P0, Gemini | `AI_API_KEY` (Google AI Studio) to be set by owner. |
| ImgBB avatar (FR-21) | P0 | API key (A-04). |
| Contact map (FR-16) | P0 | Embedded map URL or iframe source; no new map SDK. |

## 3. Optional / later phases (not in v1)

| Feature | Why deferred |
| --- | --- |
| Dark/light theme toggle | Optional distinction feature. |
| Downloadable PDF consultation invoice | Optional; basic receipt view/download (FR-19) is in v1. |
| Saved specialists / wishlist | Optional distinction feature. |

Adding any of these requires a scope amendment and owner approval before code.

## 4. Explicitly out of scope

- Native mobile apps, email/SMS/push notifications.
- Real (non-sandbox) payment processing and refunds.
- CSRF tokens, rate limiting, `helmet`/CSP, IP blocking, or any second auth system
  (see `../AGENTS.md` §5 — these were not taught in the course).
- Monorepo tooling and shared source imports between packages.
- Enterprise features: multi-tenancy, insurance claims, lab-result uploads.

## 5. Priorities

- **P0:** everything in §1 plus FR-36…FR-38 once a gateway is chosen.
- **P1:** FR-03 (Google OAuth) — attempt only with credentials and owner approval.
- **P2:** §3 optional features — only on explicit owner request.

## 6. Dependencies and external services

| Dependency | Used by | Blocking? |
| --- | --- | --- |
| MongoDB Atlas | All data + BetterAuth adapter | Yes — needed for any backend operation |
| BetterAuth MongoDB adapter | FR-01…FR-07 | Yes — auth operation |
| Sandbox gateway SDK/API | FR-36…FR-38 | Yes — payment operation only |
| AI provider SDK | FR-39…FR-41 | Yes — AI operation only |
| ImgBB API | FR-21 | Only profile operation |
| Google OAuth | FR-03 | Only if UD-07 says attempt |
| Vercel (two projects: client + server) | NFR-05 | Deployment operation |

## 7. Ambiguity register

Mirror of `PRD.md` §9 — ask before deciding unilaterally.

| ID | Ambiguity |
| --- | --- |
| UD-01 | BetterAuth mounted on Express or Next.js client? **Resolved (OP-003):** Express server, `/api/auth/*`. |
| UD-02 | Native driver or Mongoose? **Resolved (OP-002):** native driver + `express-validator`; ADR-002 Accepted. |
| UD-03 | **Resolved (2026-12-21): Stripe sandbox.** |
| UD-04 | **Resolved (2026-12-21): Gemini / Google AI Studio.** |
| UD-05 | Component kit resolved: shadcn; test tooling still open. |
| UD-06 | Exact package versions. **Resolved (OP-006):** pinned in both manifests and lockfiles. |
| UD-07 | Attempt Google OAuth or document as a gap? |

## 8. Cut list if the schedule slips

Drop in this order (last item = drop only as a final resort):

1. Theme toggle, PDF invoice, wishlist (already out of v1).
2. Google OAuth (P1, credential-dependent).
3. Contact map.
4. Testimonial slider.
5. Prescription note attachments (keep prescription text).

Keep at all costs: auth, doctor discovery, booking, payment, the four mandatory
challenges, dashboards, AI assistant, READMEs, commits.

## 9. Release gates

A change is releasable only when: its spec exists and is synced, code is written,
smoke checks pass, no unapproved dependency or security layer was added, and the
relevant AC rows from `PRD.md` §6 are verified. Final submission also requires
AC-27, AC-28, and AC-29.
