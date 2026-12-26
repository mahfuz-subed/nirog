# AI Handover — Nirog (v1)

> **Purpose:** orientation for the next coding agent. Snapshot taken 2026-12-17.
> **This file is not a decision record.** The governing sources are `../AGENTS.md`
> (rules, wins on conflict) and the documents linked below. Do not duplicate,
> reinterpret or "improve" those documents from this handover; reference them.

---

## 1. Current stage

**Docs + client app shell, OP-001…OP-007 complete (2026-12-17).** One Git
repository at the root holds `AGENTS.md`, `docs/`, and both packages with
installed dependencies, lockfiles and pinned versions. The client has a minimal
layout/fonts/home page; the server still has no `.ts` files. The owner makes all
commits (target: 32 total). OP-006 resolved UD-06.

Release target (owner decision 2026-12-19): live demo on Vercel for both packages (two projects) by 2026-12-21,
with both public GitHub repositories and the submission credentials documented.

---

## 2. Approved decisions and technology (summary with references)

| Topic | Decision | Source of truth |
| --- | --- | --- |
| Shape | Two independent packages `client/` and `server/`; no monorepo tooling; HTTP only between them. | `../AGENTS.md` §3.1, ADR-001 |
| Frontend | Next.js App Router + TypeScript + Tailwind CSS v4; emerald/lime tokens plus semantic status colors. | `../AGENTS.md` §2, §8 decision 8 |
| Backend | Standalone Express REST API, TypeScript; four-file modules (`model`, `service`, `controller`, `routes`); `app.ts` exports app, `server.ts` listens. | `../AGENTS.md` §3.2/§3.3, ADR-001 |
| Data | MongoDB Atlas; native `mongodb` driver + typed interfaces + `express-validator`. No package installed yet. | ADR-002 (Accepted), `database-design.md` |
| Auth | **BetterAuth only**, mounted on the Express server at `/api/auth/*`; its session/JWT is the token; no second JWT system. Three roles on the user record. | ADR-003 (amended OP-003), `architecture.md` §2 |
| Roles | Role chosen at signup (`patient` / `operator`); `admin` never self-registered; operator starts unverified until admin approval. | ADR-004 |
| API | REST plural nouns; `{ data, meta }` / `{ error: { code, message } }`; `401`/`403`/`409`/`422`; no stack traces. | `../AGENTS.md` §3.6 |
| Concurrency | Unique compound index `(doctorId, date, startTime)` partial on `status: "Confirmed"` → `409`. | `../AGENTS.md` §3.7, ADR-002 |
| UI rules | Sonner/toast only — never `alert()`/`confirm()`/`prompt()`; no Lorem Ipsum; realistic medical content. | `../AGENTS.md` §5 |
| Security scope | Assignment-level only; no CSRF tokens, rate limits, `helmet`, CSP, or extra auth layers. | `../AGENTS.md` §5 |
| Optional features | Theme toggle, PDF invoice, wishlist are out of v1 unless owner adds them. | `../AGENTS.md` §1 |

---

## 3. Completed work

- Root `AGENTS.md` — governing rules, stack, architecture, docs-first, security
  scope, anti-overengineering, incremental approval protocol.
- `docs/README.md` — living index with statuses and open-decision register.
- `docs/PRD.md` (OP-001) — stable FR-01…FR-44, NFR-01…NFR-10, BR-01…BR-10,
  AC-01…AC-29, assumptions, resolved/open decisions.
- `docs/project-scope.md` (OP-001) — MVP boundary, credential-dependent items,
  optional/out-of-scope, priorities, dependencies, ambiguity register, cut list.
- `docs/adr/ADR-002` — Accepted by owner (OP-002); resolves UD-02.
- `docs/database-design.md` (OP-002) — collections, fields, indexes (including
  the partial unique slot index), date model, aggregation shape, OD-01…OD-05.
- `docs/adr/ADR-003` — amended by OP-003: UD-01 resolved, BetterAuth on Express.
- `docs/architecture.md` (OP-003) — system shape, module boundaries, request
  flows, integration points, deployment topology, trade-offs. Vercel for both packages.
- `docs/ui-ux-plan.md` (OP-004) — sitemap, page inventory, navbar/footer states,
  wireframes, component inventory, emerald/lime tokens + semantic status colors.
- OP-005 config skeletons: root `.gitignore`; `client/` package.json, tsconfig,
  next.config.ts, postcss/eslint configs, `.env.example`, Tailwind token
  `globals.css`; `server/` package.json, tsconfigs, eslint config, `.env.example`;
  `.gitkeep` placeholders for the agreed module folders. No installs, no app code.
- OP-006 — `npm install` in both packages, two lockfiles, exact versions pinned
  in both manifests (UD-06 resolved). Node v24.14.0, npm 11.9.0.
- OP-007 — client `layout.tsx` with `next/font` (Manrope display + Public Sans
  body), `globals.css` tokens wired, minimal `page.tsx`. `build` + `typecheck` pass.
- Owner decision (2026-12-17): **one repository, owner makes all commits**. The
  two nested `.git` folders were removed and one root repo initialized.
- OP-008 — static Navbar + Footer (text wordmark only, no icon mark) mounted in
  `layout.tsx`; `build`, `lint`, `typecheck` pass.
- Owner decision (2026-12-17): product renamed **Nirog**; code, Tailwind tokens,
  package names, lockfiles and all docs updated. No `caresync` text remains.
- OP-009 — hero with remote Unsplash photo (host allow-listed in
  `next.config.ts`), centered search form, one `motion` entrance respecting
  reduced motion; navbar gained a search icon, active-link underline and a
  CSS-only department hover panel. `build`, `lint`, `typecheck` pass.
  Owner then removed the navbar search icon (kept Login/Register and the
  underline + hover panel).
- `docs/adr/README.md` — ADR format and index.
- `docs/adr/ADR-001` — two packages + modular server (Accepted).
- `docs/adr/ADR-002` — data layer and validation (Proposed, needs approval).
- `docs/adr/ADR-003` — BetterAuth only (Accepted; mounting location open).
- `docs/adr/ADR-004` — role model + doctor verification (Accepted).
- `docs/commands/prepare-question.md` — compact-context command for another LLM.

---

## 4. Pending work

All application work is open. Planning docs listed as *Planned* in
`docs/README.md` are created as work begins, not all at once: PRD, scope,
user flows, API specification,
roadmap, backlog, traceability, getting-started, testing, and per-operation specs.

Feature work: auth, doctor discovery, slots + appointments, payments, dashboards,
aggregations, AI assistant, profile/contact, deployment, READMEs, seeds, commits.

---

## 5. Unresolved decisions and known issues

| Item | Status / handling |
| --- | --- |
| UD-01 — BetterAuth mount point (Express vs Next.js client) | **Resolved (OP-003):** Express server; ADR-003 amended. |
| UD-02 — Native driver vs Mongoose; validation approach | **Resolved (OP-002):** native driver + `express-validator`; ADR-002 Accepted. |
| UD-03 — Payment gateway | **Resolved (2026-12-21): Stripe sandbox.** Env placeholders for Stripe; SDK added with `PAY-MODULE`. |
| UD-04 — AI provider SDK | **Resolved (2026-12-21): Gemini / Google AI Studio.** `@google/genai` added with `AI-API`. |
| UD-05 — Component kit and test tooling | **Component kit resolved (owner 2026-12-19): shadcn.** Test tooling still open; no runner without approval. Setup tracked as `UI-SHADCN`. |
| UD-06 — Exact versions | **Resolved (OP-006):** pinned in both manifests + lockfiles. |
| UD-07 — Google OAuth | **Resolved (S-06):** credentials supplied by owner; Google provider enabled. Google signups default to `patient`. |
| Commit counts | **32 meaningful commits total in the one repo**, made by the owner. Progress: 0 (no commits in the root repo yet). Do not batch at the end. |

---

## 6. Exact next operation (not yet approved)

**Next feature split into micro-operations — approve ONE at a time:**
- `OP-010` — Department section shell: `<section>` + heading only, mounted under
  the hero. No cards, no data. **Complete (build/lint/typecheck pass).**
- `OP-011` — Department card component: one reusable card (icon + name + link).
  **Complete (build/lint/typecheck pass).**
- `OP-012` — Department data array and render six cards in the section.
- `OP-012a` — Home department cards link to `/doctors?department=<slug>` (filtered results) instead of `/departments#slug`. **Complete (build/lint/typecheck pass) — bug fixed 2026-12-20.**
  **Complete (build/lint/typecheck pass).**
- `OP-013` — Equal-height responsive grid styling for the six cards.
  **Complete (build/lint/typecheck pass).**
- `OP-014` — Hero search submit wiring: reads the two fields and pushes to
  `/doctors?q=…&city=…` (doctor name + city; owner decision 2026-12-20). **Complete (build/lint/typecheck pass).**

Each step: client `build`, `lint`, `typecheck` pass; the owner commits.
All micro-operations planned for 2026-12-17 are done.

## Day 18 split — auth + doctor discovery (owner requested 2026-12-17)

One component or one behavior per step. Approve and implement **one at a time**.
This is a backlog, not a promise that all steps fit in one day.
**Next step is C-02b — do not start C-03 until the Google button is done.**

### A. Server foundation
| ID | Step |
| --- | --- |
| S-01 | `server/src/config/env.ts` — parse env vars once at startup. **Complete (typecheck/lint pass).** |
| S-02 | `server/src/db/mongo.ts` — MongoDB connect/close helper. **Complete (typecheck/lint/build pass).** |
| S-03 | `server/src/middlewares/error.ts` — error envelope + `409` mapping. **Complete (typecheck/lint/build pass).** |
| S-03a | 404 JSON handler in `app.ts` → `{ error: { code: "NOT_FOUND", message: "Route not found" } }`. **Complete (typecheck/lint/build pass).** |
| S-03b | `console.error` of unexpected errors in the central handler (owner-approved approach 2026-12-18). **Complete (typecheck/lint/build pass):** logs timestamp, method, path, status, error name and stack only; client still gets generic 500. |
| S-04 | `server/src/app.ts` — Express app, CORS, JSON, `/api/health`. **Complete (typecheck/lint/build pass).** |
| S-05 | `server/src/server.ts` — `listen()` only. **Complete (typecheck/lint/build pass).** |

### B. Authentication
| ID | Step |
| --- | --- |
| S-06 | BetterAuth instance + MongoDB adapter + role fields (`auth.model.ts`). **Complete (typecheck/lint/build pass).** Google enabled; all signups default to `patient` except explicit `operator`. |
| S-06a | Password policy in one operation: min 6 chars + one uppercase + one lowercase (PRD FR-04). Enforced server-side in `databaseHooks.user.create.before` via `APIError("BAD_REQUEST")`,BetterAuth's own `minPasswordLength: 6` overrides its default of 8; register form shows the rule. **Complete (build/lint/typecheck pass; runtime rejection not exercised).** |
| S-07 | Mount `/api/auth/*` on the Express app. **Complete (typecheck/lint/build + runtime smoke pass):** health 200, auth route 200. Local `PORT` in owner's `.env` is 5000. |
| S-08 | `middlewares/session.ts` — read session server-side. **Complete (typecheck/lint/build pass).** Stores `session`/`user` in `res.locals`; mounted on doctor/admin routers. |
| S-09 | `middlewares/require-role.ts` — `401` / `403`. **Complete (typecheck/lint/build pass).** Reads `res.locals` from S-08; mounted on doctor/admin routers. |
| S-09a | Apply `attachSession` + `requireRole` to protected routes. **Complete (2026-12-21):** `/api/appointments` (patient), `/api/slots` (operator), `/api/admin/*` (admin) all guarded. Children S-09a-1/2 are covered by this. |
| C-01 | `client/src/api/auth.ts` — browser authClient config. **Complete (build/lint/typecheck pass).** Uses `NEXT_PUBLIC_API_URL` + `credentials: "include"`. |
| C-02 | `/login` page + email sign-in behavior. **Complete (build/lint/typecheck pass).** Role-based redirect after login; Google button is a separate step. |
| C-02b | "Continue with Google" button on `/login` calling `authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/patient" })`. **Complete (build/lint/typecheck pass) — skipped item now fixed.** |
| C-03 | `/register` page + role selection + sign-up. **Complete (build/lint/typecheck pass).** Sends `role` as `patient`/`operator`; server hook blocks `admin`. Uses a variable workaround because the client type lacks `role`. |
| C-03a | Declare extra user fields on the browser client via `inferAdditionalFields`. **Complete (build/lint/typecheck pass).** Field config mirrors the server: `role` has a default, booleans are `input: false`. The C-03 variable workaround was removed. |
| C-03b | "Continue with Google" button on `/register` using `signIn.social` with `callbackURL: "/dashboard/patient"`. **Complete (build/lint/typecheck pass).** |
| C-04 | Client session hook. **Complete (build/lint/typecheck pass).** `useSession()` returns session, user, typed role, `isPending`, error; not consumed yet. |
| C-05 | Navbar authenticated dropdown. **Complete (build/lint/typecheck pass).** Avatar initials, name, role badge, role-based Dashboard/Queue/Profile links; Logout button is visual only until C-07. Desktop only. |
| C-05a | Show `user.image` as avatar via `next/image` with initials fallback; ImgBB host `i.ibb.co` allow-listed in `next.config.ts`. **Complete (build/lint/typecheck pass).** |
| C-06 | Toast provider: Sonner `2.0.8` pinned and `<Toaster />` mounted in `layout.tsx`. **Complete (build/lint/typecheck pass).** |
| C-07 | Logout behavior + toast. **Complete (build/lint/typecheck pass).** Navbar button calls `authClient.signOut()`, shows a Sonner toast, redirects to `/`. Desktop only. |

### C. Doctor profile + verification
| ID | Step |
| --- | --- |
| S-10 | Doctor model + indexes. **Complete (typecheck/lint/build pass).** `modules/doctor/doctor.model.ts`: typed document, unique `userId`, compound search index. `ensureDoctorIndexes()` not called yet. |
| S-10a | Refined doctor document: `rating?`, added `clinicAffiliation` + `bio?`, optional image/licence URL, reordered compound index (range field `fee` last). `database-design.md` synced. **Complete (typecheck/lint/build pass).** |
| S-10b | Call `ensureDoctorIndexes()` in `server.ts` before `listen()`. **Verified by S-17 seed run:** Atlas shows `_id_`, `userId_1`, and the compound index. |
| S-11 | Doctor profile service (upsert own profile). **Complete (typecheck/lint/build pass).** Explicit input allow-list; `isVerified`/`isSuspended` forced false on insert, never client-writable. |
| S-12 | Operator profile endpoints (`GET/POST/PATCH /api/doctors/me`). **Complete (typecheck/lint/build pass; unauthenticated request returns 401).** `attachSession` + `requireRole("operator")` on the router; `userId` from session; express-validator on writes; mounted at `/api/doctors`. |
| S-13 | Admin verification endpoint (`GET /api/admin/doctors/pending`, `PATCH /api/admin/doctors/:id/verify`). **Complete (typecheck/lint/build pass).** Admin-only; updates both doctor and user `isVerified`. |

### D. Discovery — Challenge 4
| ID | Step |
| --- | --- |
| S-14 | Compound filter + sort in doctor service. **Complete (typecheck/lint/build pass).** `buildDoctorFilter` (verified + non-suspended + department/location/fee range/name regex), `searchDoctors` with sort map. Pagination in S-15. |
| S-14a | Location matching: anchored case-insensitive prefix regex; lowercase normalization on profile save. Ratings rely on MongoDB null ordering (owner decision 2026-12-19). **Complete (typecheck/lint/build pass).** |
| S-15 (parent) | Server-side `.skip()`/`.limit()` + `meta` — split into S-15a and S-15b. |
| S-15a | `.skip()`/`.limit()` in `searchDoctors`, page/pageSize clamped (max 50). **Complete (typecheck/lint/build pass).** |
| S-15b | `countDocuments` + `meta` (page, pageSize, total, totalPages) in `DoctorSearchResult`. **Complete (typecheck/lint/build pass).** |
| S-16 | `GET /api/doctors` route. **Complete (typecheck/lint/build pass; runtime: 200 with `{data,meta}`, invalid `pageSize` → 422).** Public route before `attachSession`; query validation; wires `searchDoctors`. |
| C-08 | `client/src/api/doctors.ts`. **Complete (build/lint/typecheck pass).** Typed `searchDoctors(query)` with URLSearchParams and error-envelope handling. |
| C-09 | `/doctors` page shell. **Complete (build/lint/typecheck pass).** Heading + description route; no data/cards/filters yet. Plain Tailwind — shadcn refactor tracked as `UI-SHADCN`. |
| C-10 | DoctorCard component. **Complete (build/lint/typecheck pass).** Shows avatar/initials, name, qualification, department/location, fee, rating or "New"; links to `/doctors/${_id}`. Plain Tailwind — shadcn refactor tracked as `UI-SHADCN`. |
| C-11 (parent) | Filter controls UI — split into C-11a and C-11b. |
| C-11a | Presentational `DoctorFilters` form: name, department, location, fee range, sort, submit. No state or API wiring. **Complete (build/lint/typecheck pass).** Plain Tailwind — shadcn refactor tracked as `UI-SHADCN`. |
| C-11b | Filter state + wiring to `searchDoctors`. **Complete (build/lint/typecheck pass).** Controlled `DoctorFilters`, page fetches on mount and on submit, loading/error/result-count states. Results grid/pagination in C-12. |
| C-11c | Read hero `q` (doctor name) and `city` query params on `/doctors` and apply them to the filter state and first search. **Complete (build/lint/typecheck pass).** Uses `useSearchParams` inside a Suspense boundary; legacy `specialty`/`location` aliases still accepted. |
| C-11d | Render human-readable labels in shadcn Select triggers (department name, sort label) instead of raw `value` strings. **Complete (build/lint/typecheck pass) — bug fixed 2026-12-20.** |
| C-11e | Read `department` query param on `/doctors` (from department cards) into the filter state and first search. **Complete (build/lint/typecheck pass) — bug fixed 2026-12-20.** |
| C-12 (parent) | Results grid + pagination wiring — split into C-12a and C-12b. |
| C-12a | Responsive results grid of `DoctorCard` + empty state. **Complete (build/lint/typecheck pass).** |
| C-12b | Pagination controls using `meta.totalPages`. **Complete (build/lint/typecheck pass).** Previous/Next + page indicator; new searches reset to page 1. |

### E. Demo data
| ID | Step |
| --- | --- |
| S-17 | Seed script: 3 accounts + 18 verified doctors. **Complete (typecheck/lint/build pass; seed + API smoke verified).** Re-runnable; confirms doctor indexes exist. Credentials: `admin@nirog.com`/`Admin@123`, `doctor@nirog.com`/`Doctor@123`, `patient@nirog.com`/`Patient@123`. |

**Prerequisites:** env values are configured by the owner; UD-07 is resolved.
Still open: UD-05 (test tooling only — shadcn was resolved earlier). UD-03 = Stripe, UD-04 = Gemini (both resolved 2026-12-21).
Sonner was approved and added at C-06.

### F. Documentation gate
| ID | Step |
| --- | --- |
| DOC-01 | `docs/api-specification.md` — envelopes, status/error codes, pagination, auth, implemented vs planned endpoints. **Complete (2026-12-19).** |

## 6b. Orphan work register

Per `../AGENTS.md` rule 14, any wiring or follow-up discovered during an
operation gets an ID **here in the same change**. Nothing is "for later"
without an ID.

| ID | Item | Status |
| --- | --- | --- |
| S-05a | Call `closeDatabase()` on SIGINT/SIGTERM — currently unused (optional, not in assignment) | Pending |
| APPT-INDEX | Unique partial index `(doctorId, date, startTime)` on `status: Confirmed` — must be created with the appointment model | Pending; part of the Day 20 split |
| DASH-ROUTES | Role dashboard routes linked from the navbar (`/dashboard/*`) — currently 404 | Pending; part of the Day 21 split |
| PUB-PAGES (parent) | Public routes linked from navbar — split into a/b/c/d. |
| PUB-PAGES-a | `/departments` page with 6 shadcn cards and anchor IDs matching the navbar hover links; each links to `/doctors?department=<slug>`. **Complete (build/lint/typecheck pass).** |
| PUB-PAGES-b | `/how-it-works` page. **No longer required (owner decision 2026-12-20): requirement only needs the home section + navbar link.** ID retained for traceability; replaced by anchor `/#how-it-works` on the navbar and `id="how-it-works"` on the home section. |
| PUB-PAGES-c | `/about` page: vision, mission, advisory team, partner centers, clinical standards using shadcn cards. **Complete (build/lint/typecheck pass).** |
| PUB-PAGES-d | `/contact` page + `CONTACT-API`. **Complete (build/lint/typecheck pass; API smoke: valid → 201, invalid → 422).** shadcn form with toast, hotlines, emergency number, OSM embed map. |
| HOME-SECTIONS (parent) | Featured doctors, trust metrics/testimonials, how-it-works — split into a/b/c. |
| HOME-SECTIONS-a | Featured verified specialists section on home: fetches `searchDoctors({ sort: "rating_desc", pageSize: 4 })` and renders shadcn `DoctorCard`s. **Complete (build/lint/typecheck pass).** |
| HOME-SECTIONS-b | Trust metrics banner + testimonial slider (3 realistic patient quotes) using shadcn `Card`/`Button`. Metrics count up 0→target via `motion` `animate`, respecting reduced motion. **Complete (build/lint/typecheck pass).** |
| HOME-SECTIONS-c | How Nirog Works section: 4 shadcn cards (Find a doctor → Pick a slot → Pay securely → Get consultation) with Lucide icons. **Complete (build/lint/typecheck pass).** |
| AUTH-GUARD | Client private-route guards so refresh keeps auth state (no 404/504 on reload) | **Complete** (a + b; callbackUrl wiring tracked as AUTH-GUARD-c) |
| MOBILE-AUTH | Mobile navbar authenticated state. **Complete (build/lint/typecheck pass).** Mobile menu now shows avatar/initials, name, role Badge, role-based links and shadcn Logout Button; guests still see Login/Register. |
| PROFILE-API | `PATCH /api/profile` + `POST /api/profile/avatar` (ImgBB upload) | Pending; split before build |
| PROFILE-PAGE | Profile page: personal info, bio, phone, avatar (FR-21) | Pending |
| ADMIN-UI | Pending doctors (a), users/roles (b), departments/bookings/transactions (c) | **Complete** |
| PAYMENT-UI (parent) | Callback pages done as PAY-CALLBACKS-c; history + receipt done 2026-12-22. |
| SUBMIT-README | Both READMEs: name, summary, live URL, test credentials, local setup, features (NFR-07) | Pending |
| DEPLOY | Vercel for both projects, production env, hard-refresh + CORS verification | Pending |
| SUBMIT-COMMITS | Verify 32 meaningful commits in the single repo — owner makes them | Pending |
| UI-SHADCN (parent) | shadcn setup + doctors-page refactor — completed as UI-SHADCN-a/b/c. |
| UI-SHADCN-a | `shadcn init` + theme variables mapped to Nirog emerald/lime; exact versions pinned. **Complete (2026-12-20).** |
| UI-SHADCN-b | Added primitives: button, input, select, card, badge, textarea (textarea added with the contact page). **Complete (2026-12-20).** |
| UI-SHADCN-c | Refactored only doctors-page components (DoctorCard, DoctorFilters, pagination) to shadcn primitives. Other components unchanged. **Complete (build/lint/typecheck pass).** |
| S-16a | Sanitize `GET /api/doctors` response: remove raw `_id`, expose `id`. **No longer required (owner decision 2026-12-19): `_id` is kept as a string; no sanitization. Retained for traceability.** |
| S-12a | Sanitize `/api/doctors/me` response the same way. **No longer required (owner decision 2026-12-19): `_id` is kept as a string; no sanitization. Retained for traceability.** |
| DOCTOR-DETAIL-PAGE (parent) | Split into a/b/c with owner approval 2026-12-21. |
| DOCTOR-DETAIL-PAGE-a | `getDoctor(id)` + `DoctorDetail` type in `client/src/api/doctors.ts`. **Complete (build/lint/typecheck pass).** |
| DOCTOR-DETAIL-PAGE-b | `/doctors/[id]` profile display: avatar/initials, name, qualification, department/location badges, bio, fee, rating, registration, clinic. **Complete (build/lint/typecheck pass).** |
| DOCTOR-DETAIL-PAGE-c | Loading skeleton, not-found/error states with back link, and `#book` entry section with a disabled slot-picker placeholder. **Complete (build/lint/typecheck pass).** |
| DOCTOR-DETAIL-API | `GET /api/doctors/:id` — public verified/non-suspended doctor detail. **Complete (typecheck/lint/build pass; smoke: 200, invalid id 422, `/me` still 200 after route reorder).** |
| PUBLIC-SLOTS-API | Public `GET /api/slots/public?doctorId=&date=` — available slots excluding confirmed bookings. **Complete (2026-12-21; typecheck/lint/build pass; smoke: 200 with slots, invalid id 422, operator routes still guarded).** |
| DOCTOR-DETAIL-BOOKING (parent) | Split into a/b with owner approval 2026-12-21. |
| DOCTOR-DETAIL-BOOKING-a | `listPublicSlots` client call + shadcn slot picker on the detail page with date filter and selected-slot summary. **Complete (build/lint/typecheck pass).** |
| DOCTOR-DETAIL-BOOKING-b | Symptom/history inputs + `POST /api/appointments`, success/error toast, redirect to patient appointments. **Complete (build/lint/typecheck pass).** Booking stays Pending/Unpaid until payment. |

The register holds **operations only**. The Day 20 and Day 21 work was split
into operation IDs by TRACE-REGISTER — see §6c. A "day" is not an operation.

## 6c. Registered revised-schedule backlog (TRACE-REGISTER, 2026-12-20)

These IDs were proposed in chat on 2026-12-19 but were **never written into
tracking** until now. They are registered here with their original dates and
descriptions. Nothing is marked complete unless stated. Parent IDs already in
§6b are retained; child IDs map back to them.

### Proposed 2026-12-19 — still Pending

| ID | Parent | Description | Status |
| --- | --- | --- | --- |
| PAY-DECISION | — | Resolve UD-03. **Complete (2026-12-21): Stripe sandbox; `PAYMENT_GATEWAY=stripe` in `.env.example`.** |
| AI-DECISION | — | Resolve UD-04. **Complete (2026-12-21): Gemini; `AI_PROVIDER=gemini` in `.env.example`.** |
| SLOT-MODEL | — | Slot document + unique `(doctorId, date, startTime)` index. **Complete (typecheck/lint/build pass).** `ensureSlotIndexes()` exported but not wired yet (SLOT-INDEX-STARTUP). |
| SLOT-INDEX-STARTUP | SLOT-MODEL | Call `ensureSlotIndexes()` in `server.ts` before `listen()`. **Complete (typecheck/lint/build pass); Atlas confirms `doctorId_1_date_1_startTime_1` on `slots`.** |
| SLOT-SERVICE | — | Slot CRUD service with overlap rejection (409), time-order check (422), session-derived identity passed in by controller. **Complete (typecheck/lint/build pass).** |
| APPT-MODEL | — | Appointment document (status, payment, prescription, feedback). **Complete (typecheck/lint/build pass).** |
| APPT-REF-INDEX | APPT-MODEL | Unique index on `bookingReference`. **Pending — registered 2026-12-21.** |
| APPT-INDEX-a | APPT-INDEX | `ensureAppointmentIndexes()` defines unique `(doctorId, date, startTime)` with partial filter `status: Confirmed`. **Complete (typecheck/lint/build pass).** Not wired yet. |
| APPT-INDEX-b | APPT-INDEX | Call `ensureAppointmentIndexes()` in `server.ts` before `listen()`. **Complete (typecheck/lint/build pass); Atlas confirms unique partial index `doctorId_1_date_1_startTime_1` with `status: Confirmed`.** |

### Proposed 2026-12-20 — still Pending unless noted

| ID | Parent | Description | Status |
| --- | --- | --- | --- |
| SLOT-API | — | Operator `GET/POST /api/slots`, `PATCH/DELETE /api/slots/:id`. **Complete (typecheck/lint/build pass; smoke: unauth 401, create 201, duplicate 409, delete ok).** Doctor id/name/clinic from session lookup. |
| SLOT-UI (parent) | Split into SLOT-UI-a/b/c with owner approval 2026-12-20. |
| SLOT-UI-a | Typed `client/src/api/slots.ts` (list/create/update/delete) with credentials + error envelope. **Complete (build/lint/typecheck pass).** |
| SLOT-UI-b | Slot form component with shadcn `Input`/`Select`/`Button`: date, mode, start/end, fee, optional cancel. Calls parent `onSubmit`; no API call inside. **Complete (build/lint/typecheck pass).** |
| SLOT-UI-b1 | Date picker must not allow past dates (`min` = today, local time). **Complete (build/lint/typecheck pass).** |
| SLOT-UI-b2 | Server-side rejection of past slot dates using Asia/Dhaka "today" in `slot.routes.ts`. **Complete (typecheck/lint/build pass; smoke: past 422, future 201).** |
| SLOT-UI-c1/c2/c3 | `/dashboard/operator/slots` page: list, create via `SlotForm`, edit and delete with Sonner feedback. Done together with owner approval 2026-12-21. **Complete (build/lint/typecheck pass).** |
| APPT-SERVICE | — | Patient-side booking service: create with confirmed-slot collision check (409), list own, detail, cancel pending only. Reference `NIR-YYYYMMDD-XXXXXX` (OD-04 still open). **Complete (typecheck/lint/build pass).** |
| APPT-SERVICE-OP (parent) | Split into a/b/c with owner approval 2026-12-21. |
| APPT-SERVICE-OP-a | `listDoctorQueue(doctorId, date?)` + `markAttendance(doctorId, id, attended)` in appointment service. **Complete (typecheck/lint/build pass).** |
| APPT-SERVICE-OP-b | `updateAppointmentStatus` (allowed transitions), `issuePrescription` (prescription + optional note). **Complete (typecheck/lint/build pass).** |
| APPT-SERVICE-OP-c | Operator `GET /api/appointments/queue`, PATCH status/attendance/prescription. **Complete (typecheck/lint/build pass; full smoke after re-seed: queue 1, status In-Progress, attendance true, prescription saved).** |
| DEMO-DATA-REFRESH | Re-ran S-17 seed and verified operator flow. **Complete (2026-12-21).** Test data cleaned up afterwards. |
| APPT-API | — | Patient `POST/GET /api/appointments`, `GET /api/appointments/:id`, `PATCH /api/appointments/:id/cancel`. **Complete (typecheck/lint/build pass; full smoke: create Pending/Unpaid, list, cancel → Cancelled).** Operator endpoints remain in APPT-SERVICE-OP. |
| APPT-PATIENT-UI (parent) | Split into a/b/c by owner 2026-12-21; all done together. |
| APPT-PATIENT-UI-a | Typed `client/src/api/appointments.ts` (create/list/cancel). **Complete.** |
| APPT-PATIENT-UI-b | `/dashboard/patient/appointments` page with list + status badges. **Complete.** |
| APPT-PATIENT-UI-c | Cancel action (Pending only) with Sonner feedback. **Complete (build/lint/typecheck pass for all three).** |
| APPT-QUEUE-UI (parent) | Split into a/b/c by owner 2026-12-21; all done together. |
| APPT-QUEUE-UI-a | Extended appointments API client: queue, status, attendance, prescription. **Complete.** |
| APPT-QUEUE-UI-b | `/dashboard/operator/patients` page with queue list, status badges, symptoms/history and date filter. **Complete.** |
| APPT-QUEUE-UI-c | Start/complete, attendance toggle, prescription + note URL with Sonner feedback. **Complete (build/lint/typecheck pass for all three).** |
| S-09a-1 | S-09a | Guard slot routes with session + role | **Complete** (covered by S-09a) |
| S-09a-2 | S-09a | Guard appointment/admin routes with session + role | **Complete** (covered by S-09a) |
| PAY-MODULE (parent) | Split into a/b/c with owner approval 2026-12-21. |
| PAY-MODULE-a | Install `stripe@23.4.0` pinned; lockfile updated. Keys remain optional in `env.ts` so the server starts without them; validation moves to the payment service. **Complete (typecheck/lint/build pass).** |
| PAY-MODULE-b | `createCheckoutSession(patientId, appointmentId)`: validates ownership + Pending/Unpaid, creates Stripe Checkout session in BDT, returns URL. Throws `PAYMENT_NOT_CONFIGURED` when keys are blank. **Complete (typecheck/lint/build pass; runtime needs real keys).** |
| PAY-MODULE-c | `POST /api/payments/init` (patient, owner id from session, returns `{ data: { url } }`). **Complete (typecheck/lint/build pass; smoke: unauth 401, invalid id 422, and with real key returns `checkout.stripe.com` URL).** |
| PAY-CALLBACKS (parent) | Split into a/b/c with owner approval 2026-12-22. |
| PAY-CALLBACKS-a | `transaction` model + unique `(gateway, transactionId)` and `bookingReference` indexes wired at startup. **Complete (typecheck/lint/build pass).** |
| PAY-CALLBACKS-b | `GET /api/payments/success|fail|cancel`: retrieve Stripe session, save transaction (upsert), confirm appointment on success, redirect to client. **Complete (typecheck/lint/build pass; smoke: all three 302).** |
| PAY-CALLBACKS-c | `/payment/success`, `/payment/fail`, `/payment/cancel` shadcn result pages with link to patient appointments. **Complete (build/lint/typecheck pass).** |
| PAY-HISTORY-API | — | `GET /api/payments/history` — patient-only, newest first. **Complete (typecheck/lint/build pass; smoke: unauth 401, patient 200).** |
| PAYMENT-UI-a | PAYMENT-UI | Client callback pages | **Complete** (PAY-CALLBACKS-c) |
| PAYMENT-UI-b | PAYMENT-UI | `client/src/api/payments.ts`, `/dashboard/patient/payments` list, printable HTML receipt with appointment details, doctor registration, fee and payment confirmation. **Complete (build/lint/typecheck pass).** |
| ANALYTICS-OP-API | — | `GET /api/analytics/operator` using `$match`/`$group`/`$project` + `$sort`: monthly revenue, volume, avg rating, plus summary `meta`. **Complete (typecheck/lint/build pass; smoke: unauth 401, patient 403, operator 200).** |
| ANALYTICS-ADMIN-API | — | `GET /api/analytics/admin`: total users, paid revenue, active appointments, top 5 specialties via `$lookup`/`$group`. **Complete (typecheck/lint/build pass; smoke: unauth 401, doctor 403, admin 200).** |
| ANALYTICS-UI | `client/src/api/analytics.ts`, `/dashboard/operator/analytics` (revenue/volume/rating + monthly bars), `/dashboard/admin/analytics` (users/revenue/active + top specialties). Done together with owner approval 2026-12-22. **Complete (build/lint/typecheck pass).** |
| ADMIN-USERS-API (parent) | Split into a/b/c with owner approval 2026-12-22. |
| ADMIN-USERS-API-a | `GET /api/admin/users` — allow-listed fields + role counts in `meta`. **Complete (typecheck/lint/build pass; smoke: unauth 401, admin 200).** |
| ADMIN-USERS-API-b | `PATCH /api/admin/users/:id/role` — allow-listed role change, self-change blocked (403). **Complete (typecheck/lint/build pass; smoke: role changed/restored, self-change 403).** |
| ADMIN-USERS-API-c | `PATCH /api/admin/users/:id/suspend` — toggle `isSuspended`, self-suspend blocked (403). **Complete (typecheck/lint/build pass; smoke: suspend/self 403/reactivate).** |
| ADMIN-DEPTS-API | — | Admin `GET/POST/PATCH /api/admin/departments` (departments collection + unique `slug` index; no DELETE, use `isActive`). **Complete (typecheck/lint/build pass; smoke: unauth 401, patient 403, admin GET 200, POST 201 with lowercase slug, duplicate 409 `DEPARTMENT_EXISTS`, PATCH 200/404/422, slug immutable, Atlas unique `slug_1` index).** Spec: `docs/operations/admin-depts-api.md`. |
| ADMIN-BOOKINGS-API | — | `GET /api/admin/bookings` — all appointments newest first with `patientName`/`patientEmail` via `$lookup` on `user`. **Complete (typecheck/lint/build pass; smoke: unauth 401, patient/operator 403, admin 200 with `patientEmail` and no raw `patient` field).** Spec: `docs/operations/admin-bookings-api.md`. |
| ADMIN-TX-API | — | `GET /api/admin/transactions` — all gateway transactions newest first with `patientName`/`patientEmail` and `meta` (`count`, `paidCount`, `paidTotal`). **Complete (typecheck/lint/build pass; smoke: unauth 401, patient/operator 403, admin 200 with `paidTotal` and no raw `patient` field).** Spec: `docs/operations/admin-tx-api.md`. |
| ADMIN-UI-a | ADMIN-UI | `client/src/api/admin.ts` (`listPendingDoctors`, `reviewDoctor`) + `/dashboard/admin/doctors` verification queue with licence link, Approve/Reject and Sonner toasts. **Complete (build/lint/typecheck pass; route 200 with heading, unauth pending API 401, admin GET 200).** Spec: `docs/operations/admin-ui-a.md`. |
| ADMIN-UI-b | ADMIN-UI | `client/src/api/admin.ts` additions (`listAdminUsers`, `setUserRole`, `setUserSuspended`) + `/dashboard/admin/users` with role counts, role Select, Suspend/Reactivate, self-row disabled, Sonner toasts. **Complete (build/lint/typecheck pass; route 200, unauth GET 401, admin GET 200 with role counts).** Spec: `docs/operations/admin-ui-b.md`. |
| ADMIN-UI-c | ADMIN-UI | `client/src/api/admin.ts` additions (`listDepartments`, `createDepartment`, `updateDepartment`, `listAdminBookings`, `listAdminTransactions`) + `/dashboard/admin/departments` (create/edit/activate), `/dashboard/admin/bookings`, `/dashboard/admin/transactions`. **Complete (build/lint/typecheck pass; all 3 routes 200, unauth GETs 401, admin GETs 200, department create/duplicate/toggle verified).** Spec: `docs/operations/admin-ui-c.md`. |
| AI-API | — | `POST /api/ai/chat` (patient-only) via `@google/genai@3.12.0` + Gemini `gemini-2.5-flash` JSON schema; returns triage `guidance`, `suggestedDepartment` (6 FR-12 slugs), real verified `specialists` from `doctors`, fixed `disclaimer`. **Complete (typecheck/lint/build pass; smoke: unauth 401, admin/operator 403, blank/overlong 422, missing key `500 AI_NOT_CONFIGURED`. Requires `AI_MODEL` env (no built-in default/fallback model, owner decision 2026-12-26); live Gemini smoke with owner's `AI_API_KEY` + `AI_MODEL=gemma-4-26b-a4b-it` returned 200 with triage guidance, `general-medicine` and `dermatology` routing, 3 real verified specialists each, and the fixed disclaimer).** Spec: `docs/operations/ai-api.md`. |
| AI-UI | — | `client/src/api/ai.ts` + `/ai-assistant` chat page (shadcn Card/Textarea/Button, transcript, department label, links to verified specialists, permanent + per-reply disclaimer, Sonner errors). **Complete (build/lint/typecheck pass; route 200 with heading, disclaimer and input).** Spec: `docs/operations/ai-ui.md`. |
| CONTACT-API | PUB-PAGES-d | `POST /api/contact` support-ticket endpoint | **Complete** (implemented with PUB-PAGES-d) |

### Bug fixes 2026-12-24

| ID | Description | Status |
| --- | --- | --- |
| FIX-PROFILE-KEYS | `/profile` rendered `AvatarCard` and `ProfileForm` as siblings with the same React key `user.id`, causing a duplicate-key warning. Keys are now `${user.id}-avatar` and `${user.id}-form`. | **Complete (build/lint/typecheck pass; browser console on `/profile` has 0 errors).** |
| FIX-IMGBB-AVATARS | Uploaded ImgBB avatars rendered broken: direct URL returned `200 image/jpeg`, but Next.js `<Image>` routed it through `/_next/image`, whose upstream fetch timed out (`504`). Added `unoptimized` to the 3 user-avatar `<Image>` elements (navbar, `/profile`, `/register`) so the browser loads `i.ibb.co` directly. | **Complete (build/lint/typecheck pass; browser smoke: direct `i.ibb.co` GET 200, `naturalWidth=452`, 0 console errors).** |

### Bug fixes 2026-12-22 (done together with owner approval)

| ID | Description | Status |
| --- | --- | --- |
| FIX-DEPT-LINKS | Navbar popover department links in `client/src/components/navbar.tsx` changed from `/departments#<slug>` to `/doctors?department=<slug>` so they open the filtered specialist list. | **Complete** |
| FIX-SLOT-PICKER | `client/src/components/slot-picker.tsx` loads all available slots for the doctor at once, auto-selects the earliest available date (today if slots exist), and renders clickable available-date chips alongside the date input. | **Complete (build/lint/typecheck pass)** |
| FIX-DEMO-SLOTS | `server/src/db/seed.ts` idempotently seeds 3 upcoming slots per doctor (54 total) using deterministic `_id`s and `ensureSlotIndexes()`, preserving operator-created slots. Re-ran seed. | **Complete (typecheck/lint/build pass; booking smoke 201 + slot removal verified)** |

### Demo photos & department section 2026-12-22 (owner-approved, slots deferred)

| ID | Description | Status |
| --- | --- | --- |
| DEMO-DOCTOR-PHOTOS | `client/next.config.ts` allows `images.pexels.com` (Unsplash already allowed); `server/src/db/seed.ts` assigns 18 distinct free HD doctor portraits (Unsplash + Pexels, matched to each doctor's gender/name) via `profileImage`. No new dependency. Re-ran seed. | **Complete (typecheck/lint/build pass; API returns 18 unique photos, all 18 URLs HTTP 200; visual check on `/doctors` passes)** |
| DEPT-SECTION-REDESIGN | `client/src/components/departments-section.tsx` + `department-card.tsx`: photo-led editorial grid with 6 real clinical photographs (ECG, brain scan, pediatric checkup, skin exam, X-ray review, stethoscope + notes), numbered 01–06, clinical scope lines, restrained hover zoom. No gradients/glows/emoji/AI-generated art. | **Complete (typecheck/lint/build pass; browser screenshot + all 6 photo URLs checked)** |
| DEMO-SLOTS-2027 | Extend seeded daily slots for all 18 doctors through 2027-11-30 (≈18.5k docs, batched inserts, deterministic `_id`s). | **Deferred by owner to end of project** — do not implement yet. |

### Payment wiring 2026-12-22 (orphan from `DOCTOR-DETAIL-BOOKING-b`)

| ID | Description | Status |
| --- | --- | --- |
| PAY-CLIENT-a | `client/src/api/payments.ts` — `initPayment(appointmentId)` calls `POST /api/payments/init` and returns the Stripe Checkout URL. | **Complete** |
| PAY-CLIENT-b | `client/src/app/doctors/[id]/page.tsx` — after booking, calls `initPayment` and sends the browser to Stripe Checkout; on payment-init error, toasts and falls back to `/dashboard/patient/appointments` so the booking is not lost. | **Complete** |
| PAY-CLIENT-c | `client/src/app/dashboard/patient/appointments/page.tsx` — "Pay now" button for `Pending` + `Unpaid` appointments to resume payment later. | **Complete (build/lint/typecheck pass)** |

### Payment callback wiring 2026-12-22

| ID | Description | Status |
| --- | --- | --- |
| PAY-CALLBACK-WIRING | Root cause: `createCheckoutSession` set Stripe `success_url`/`cancel_url` to the static client pages, bypassing `GET /api/payments/success` and `cancel` which verify the session, record the transaction and set the appointment `Confirmed`/`Paid`. Added `SERVER_ORIGIN` to `env.ts` and `.env.example`, and pointed Checkout URLs at `${env.serverOrigin}/api/payments/success?session_id={CHECKOUT_SESSION_ID}` and `/api/payments/cancel` (server still redirects to client result pages). **Complete (typecheck/lint/build pass; new Checkout session URLs verified via Stripe API; paid session `cs_test_a0bDDXQ...` replayed through callback → transaction recorded, appointment `Confirmed`/`Paid`).** Production must set `SERVER_ORIGIN` to the deployed server URL. | **Complete** |

### Proposed 2026-12-21 — still Pending

| ID | Parent | Description | Status |
| --- | --- | --- | --- |
| DASH-ROUTES-a | DASH-ROUTES | `/dashboard/patient` overview: next appointment from `listAppointments()`, summary counts, 4 quick actions. **Complete (build/lint/typecheck pass; browser smoke: patient login via callbackUrl, hard refresh keeps session, 0 appointments empty state, admin redirected to `/dashboard/admin`).** Spec: `docs/operations/dash-routes-a.md`. |
| DASH-ROUTES-b | DASH-ROUTES | `/dashboard/operator` overview: today's queue from `listQueue()`, earnings snapshot from `getOperatorAnalytics()`, 3 quick actions. **Complete (build/lint/typecheck pass; browser smoke: operator login + hard refresh keeps session, empty today queue, patient redirected to `/dashboard/patient`).** Spec: `docs/operations/dash-routes-b.md`. |
| DASH-ROUTES-c | DASH-ROUTES | `/dashboard/admin` overview: `getAdminAnalytics()` + pending verification count, 4 metric cards, 6 management shortcuts. **Complete (build/lint/typecheck pass; browser smoke: admin login + hard refresh keeps session, real metrics `4 users / ৳900 / 1 active / 0 pending`, patient redirected to `/dashboard/patient`).** Spec: `docs/operations/dash-routes-c.md`. |
| PROFILE-API-a | PROFILE-API | `server/src/modules/profile/` (service/controller/routes) + `PATCH /api/profile` (any authenticated role; allow-listed `name`/`bio`/`phone`, session-derived user id); `phone`/`bio` declared in BetterAuth `additionalFields`. **Complete (typecheck/lint/build pass; smoke: unauth 401, invalid 422, patient/operator 200 with unknown `role` ignored).** Spec: `docs/operations/profile-api-a.md`. |
| PROFILE-API-b | PROFILE-API | `POST /api/profile/avatar` — raw `image/*` body ≤2 MB via `express.raw`, ImgBB via built-in `fetch`/`FormData`, updates `user.image`. **Complete (typecheck/lint/build pass; smoke: unauth 401, non-image 422, oversized 422). Initial tests hit ImgBB error 103, but a real ImgBB upload URL is now stored on `hadia@example.com` so the key/account works; broken avatars were traced to Next.js `/_next/image` upstream timeout and fixed via `unoptimized` (FIX-IMGBB-AVATARS).** Spec: `docs/operations/profile-api-b.md`. |
| PROFILE-PAGE-a | PROFILE-PAGE | `client/src/api/profile.ts` + `/profile` form (name, phone, bio), prefilled from session, Sonner toasts; `client/src/api/auth.ts` mirrors `phone`/`bio` fields. **Complete (build/lint/typecheck pass).** Spec: `docs/operations/profile-page-a.md`. |
| PROFILE-LINKS | PROFILE-PAGE | Navbar "Profile Settings" links (desktop + mobile) point to `/profile` instead of `/dashboard/<role>/profile` (404). **Complete (build/lint/typecheck pass; browser smoke: both links `href="/profile"`, clicking opens profile page).** Spec: `docs/operations/profile-links.md`. |
| SIGNUP-AVATAR-UPLOAD | — | Public `POST /api/uploads/avatar` (reuses ImgBB service, returns `{ data: { url } }`) + `/register` photo picker with preview and Sonner feedback; URL passed as `image` to sign-up. **Complete (server + client build/lint/typecheck pass; API smoke: non-image 422, >2 MB 422, valid PNG maps ImgBB failures to `IMAGE_UPLOAD_FAILED`; browser smoke: picker + both toasts). Live upload success confirmed via a real ImgBB URL on `hadia@example.com`; avatar rendering fixed by FIX-IMGBB-AVATARS.** Spec: `docs/operations/signup-avatar-upload.md`. |
| AI-ACCESS-UI | — | Hide `/ai-assistant` navbar link for operator/admin; role-aware fallback on `/ai-assistant` (operator/admin → "patient accounts only" + dashboard link; guest → login prompt; disclaimer in all states). **Complete (build/lint/typecheck pass; browser smoke across guest/patient/operator/admin: links 2/2/0/0, form only for patient).** Spec: `docs/operations/ai-access-ui.md`. |
| TEST-FLOWS | — | Role-by-role manual test checklists (Guest → Patient → Operator → Admin → cross-cutting) with Mermaid flowchart in `docs/testing.md`. **Created 2026-12-25.** |
| ADMIN-DOCTOR-SUSPEND-UI | — | `PATCH /api/admin/users/:id/suspend` + `listAdminUsers()` on `/dashboard/admin/doctors`; Suspend/Reactivate button per pending doctor card with Sonner toasts. **Complete (build/lint/typecheck pass; browser smoke: temporary pending doctor suspended → "Reactivate" → reactivated → "Suspend", cleanup done).** Spec: `docs/operations/admin-doctor-suspend-ui.md`. |
| UI-BRAND-ICON | — | `HeartPulse` brand mark in navbar/footer + modern X SVG logo in footer (owner reversed OP-008). **Complete (build/lint/typecheck pass; browser smoke: header SVG 1, footer SVGs 2, X link `https://x.com/`, 0 console errors).** Spec: `docs/operations/ui-brand-icon.md`. |
| HERO-SPECIALTY-SEARCH | — | Hero bar now Specialty + City (reverses OP-014); `GET /api/doctors?specialty=` case-insensitive partial regex with escaped metacharacters (`SPECIALTY-API`), single merged "Specialty" field in `/doctors` filters (Department Select removed; `SPECIALTY-FILTER-UI`). **Complete (server + client build/lint/typecheck pass; API smoke: `cardio`→cardiology, `medicine`→general-medicine, `.*`/`[invalid`→0, exact `department` wins; browser smoke: hero "cardio"+"dhaka"→`/doctors?specialty=cardio&city=dhaka` with 1 result, filter "medicine"→3 results).** Spec: `docs/operations/specialty-search.md`. |
| PROFILE-PAGE-b | PROFILE-PAGE | `client/src/api/profile.ts` `uploadAvatar()` + `/profile` `AvatarCard` (initials/`next/image` preview, file picker, 2 MB client check, Sonner feedback). **Complete (build/lint/typecheck pass; browser smoke: avatar card + Upload photo visible, >2 MB client toast, valid PNG triggers server `IMAGE_UPLOAD_FAILED` toast due to ImgBB error 103).** Spec: `docs/operations/profile-page-b.md`. |
| AUTH-GUARD-a | AUTH-GUARD | `client/src/hooks/use-auth-guard.ts` — `useAuthGuard(allowedRoles)` using BetterAuth `useSession`; redirects to `/login?callbackUrl=…` or own role dashboard. **Complete (build/lint/typecheck pass).** Spec: `docs/operations/auth-guard-a.md`. |
| AUTH-GUARD-b | AUTH-GUARD | Role-segment layouts (`patient`/`operator`/`admin`) calling `useAuthGuard`; covers all dashboard routes. **Complete (build/lint/typecheck pass; browser smoke: logged-out → `/login?callbackUrl=…`, patient on admin route → `/dashboard/patient`, admin hard refresh stays on `/dashboard/admin/users`).** Spec: `docs/operations/auth-guard-b.md`. |
| AUTH-GUARD-c | AUTH-GUARD | `safeCallbackUrl()` + `callbackUrl` support on `/login` (email, Google OAuth, Suspense boundary) and cross-links; `/register` sign-up always goes to the role dashboard (owner decision 2026-12-24). **Complete (build/lint/typecheck pass; browser smoke: guarded admin route → login with callbackUrl → admin sign-in returns to `/dashboard/admin/users`; unsafe external callbackUrl falls back to `/dashboard/admin`; valid callbackUrl preserved in register link).** Spec: `docs/operations/auth-guard-c.md`. |
| SUBMIT-README-a | SUBMIT-README | Client README | Pending |
| SUBMIT-README-b | SUBMIT-README | Server README | Pending |
| DEPLOY-a | DEPLOY | Backend `server/vercel.json` (`@vercel/node` builds/routes, same pattern as owner's PizzaHub server) + `server/src/vercel-handler.ts` exporting `app`. **Complete (typecheck/lint/build pass; local handler smoke via `http.createServer`: `/api/health` 200, unauth `/api/admin/users` 401; fixed Vercel 404 by targeting `src/vercel-handler.ts` instead of `dist/` so `@vercel/node` compiles TS directly). Production env vars still to be set in Vercel.** Spec: `docs/operations/deploy-backend-vercel.md`. |
| DEPLOY-b | DEPLOY | Deploy both projects | Pending |
| DEPLOY-c | DEPLOY | Verify hard-refresh, CORS, no 404 | Pending |

`S-05a` and `SUBMIT-COMMITS` were already tracked in §6b and are not duplicated
here. `DOCTOR-DETAIL-PAGE` is also already tracked in §6b.

After that, each operation follows: **PLAN → WAIT FOR APPROVAL → IMPLEMENT ONE
OPERATION → EXPLAIN → VERIFY → WAIT FOR NEXT APPROVAL** (`../AGENTS.md` §9).

---

## 7. Constraints every agent must follow

1. **Docs-first and same-change.** Spec in `docs/` before non-trivial code;
   docs updated in the same change. `AGENTS.md` wins on conflict.
2. **No unilateral decisions.** Scope, dependencies, API/data-model/security
   changes and framework/driver switches need an ADR and explicit owner approval.
3. **Do not scaffold, install, or implement yet** beyond the approved docs.
4. **One operation per response.** Never implement two operations together.
5. **No dependencies without justification** (problem, why existing tools fail,
   footprint, reuse). One tool per job; prefer boring technology; delete dead code.
6. **Server structure** as in ADR-001; business rules in services, DB access in
   model/service, no generic `utils/` dumping ground.
7. **Security is assignment-scoped** (`AGENTS.md` §5): BetterAuth roles checked
   server-side, derived identity, env-only secrets, generic errors, toast-only UI.
   Do not add untaught security layers.
8. **Never use browser `alert()`, `confirm()`, or `prompt()`**; no Lorem Ipsum.
9. **Testing:** no runner chosen; typecheck/build + manual smoke per operation;
   final checks for 401/403, slot collision, payment callbacks, private-route refresh.
10. **Keep docs useful, not ceremonial** — short, concrete, example-driven;
    reference the PRD/ADRs instead of copying them.
11. **Micro-operations:** one component or one behavior per operation; list the
    breakdown and get approval for each step (`../AGENTS.md` incremental rules
    11–13). Approval of a feature is not approval of its steps.
12. **Environment note:** workspace is Windows at
    `C:\Users\mahfu\Desktop\MERN\Programming Hero\nirog`; the directory is not
    yet a Git repository.
