# AGENTS.md — Nirog

> This is the governing document for this repository. Any agent, contractor, or
> team member working here must read it fully before making changes. When this
> document conflicts with a stale README, tutorial, or personal preference,
> **this document wins** until it is formally amended.

---

## 1. Project purpose and goals

### Purpose
Nirog is a role-based telehealth and specialist-care booking platform. Patients
find verified specialists, inspect slots, get AI-guided triage, book in-person or
online consultations, and pay through a sandbox gateway. Operators manage slots,
patient queues, prescriptions, and earnings. Admins verify doctors, manage
departments, and audit bookings and revenue.

### Goals (v1 — assignment scope)
1. Register/login with **BetterAuth** as `patient`, `operator`, or `admin`;
   operators start unverified until an admin approves them.
2. Patients discover specialists with compound filtering, sorting, and pagination.
3. Operators create slots; the system prevents double-booking a confirmed slot.
4. Patients book a slot and pay; operators advance appointment status and issue
   prescriptions; admins verify and audit.
5. AI Health Assistant gives triage guidance, recommends a department and
   specialists, and always shows a medical safety disclaimer.
6. Meet the four mandatory technical challenges: aggregation pipeline, slot
   collision prevention, role-based auth middleware, compound query + pagination.

### Explicitly out of scope for v1
- Optional distinction features unless the owner adds them: dark/light theme,
  PDF invoice, saved specialists/wishlist.
- Native mobile apps, email/SMS notifications, real (non-sandbox) payments.
- Any security layer not in the assignment or taught in the course: CSRF tokens,
  rate limiting, `helmet`/CSP, IP blocking, extra auth systems.

Anything outside this list requires a written scope change in `docs/` and the
owner's explicit approval **before** code is written.

### Definition of done
A feature is done only when: its doc spec exists and is updated in the same
change, code is written, the relevant smoke checks pass, the rules in §5 hold,
and no unnecessary dependency was added.

---

## 2. Agreed technology stack

| Layer | Technology |
| --- | --- |
| Frontend | **Next.js** (App Router), **TypeScript** |
| Styling | **Tailwind CSS v4** + shadcn/Hero UI/DaisyUI (component kit TBD) |
| Motion / icons | Framer Motion or Motion, `lucide-react` |
| Notifications | Sonner or React Hot Toast — **never** `alert()` / `confirm()` / `prompt()` |
| Backend | **Node.js + Express**, TypeScript |
| Database | **MongoDB Atlas** |
| Auth | **BetterAuth** with MongoDB adapter — supplies sessions/JWT and roles |
| Payment | **Stripe** (owner decision 2026-12-21); gateway code stays in `modules/payments` |
| AI | **Gemini / Google AI Studio** via `@google/genai` (owner decision 2026-12-21) |
| Deployment | **Vercel for both** (two separate projects) |

### Version policy
- Pin exact versions in each `package.json`; no floating `latest` tags.
- Record a chosen major version in an ADR when a dependency is first introduced.
- Use the same Node major version locally and in deployment.

### Current state of the repository
**Docs + client app shell (synced 2026-12-17).** One Git repository at `nirog/`
holds `AGENTS.md`, `docs/`, and the `client/` and `server/` packages with
installed dependencies, pinned versions, and lockfiles. The client has a root
layout with fonts, Navbar/Footer, and a home page with a hero image and search
bar (`build` passes); the server has its env config and Mongo helper (S-01/02).
**The owner makes all commits — agents never commit.**
Implement only after the owner approves the relevant operation.

---

## 3. Architecture and coding conventions

### 3.1 Repository layout (agreed)
```
nirog/
├── AGENTS.md              # this document
├── docs/                  # all project documentation (see §4)
├── client/                # Next.js frontend (TypeScript + Tailwind)
└── server/                # Express REST API (TypeScript)
```
- Two independent packages, each with its own `package.json`, lockfile, and
  config, inside **one** Git repository at the root. No monorepo tooling
  (npm workspaces, pnpm, Turborepo, Nx). The owner makes all commits.
- No cross-package source imports. `client/` talks to `server/` only over HTTP.
- Keep the root folder name as given; do not rename or nest it.

### 3.2 Next.js + standalone Express boundary
Next.js can host server logic, but the API deliberately lives in a standalone
Express service. Do not silently move API logic into Next.js route handlers or
Server Actions. Changing this boundary requires an ADR and owner approval.

| Trade-off | Notes |
| --- | --- |
| Benefit | Independently deployable/testable backend; explicit REST contract. |
| Cost | Two processes, two builds, CORS + API URL configuration. |
| Mitigation | One hand-maintained contract in `docs/api-specification.md` (not yet created). |

### 3.3 Server architecture
Mirror the **as-implemented** module shape from the previous project:
```
server/src/
├── config/      # env parsing, constants (no secrets)
├── modules/     # e.g. auth, doctors, slots, appointments, payments, admin, ai, analytics
│   └── <feature>/
│       ├── <feature>.model.ts       # collection + document types
│       ├── <feature>.service.ts     # business rules and collection access
│       ├── <feature>.controller.ts  # request/response mapping
│       └── <feature>.routes.ts      # HTTP routing only
├── middlewares/ # auth/session, role guard, error handling
├── db/          # connection setup
└── app.ts       # Express app factory (no listen() here)
```
- `app.ts` exports the app; only `server.ts` calls `listen()`.
- Business rules live in services. Routes/controllers contain no domain logic.
- Do not create generic `utils/`, `helpers/`, or `common/` folders until a real,
  repeated need is documented.

### 3.4 Client architecture
- Next.js App Router; small components colocated with the route/feature.
- Data fetching lives in a per-feature API client module, not inside JSX.
- Components render data; they do not build URLs or parse raw responses inline.
- Client components that read state or call the API are explicitly `"use client"`.
- Tailwind utility classes in markup; extract repeated patterns into components.
- Consistent card heights via fixed `min-h-*` + flex layout.

### 3.5 Naming and style
- Files: `kebab-case.ts` / `.tsx`; feature folders lowercase singular.
- Types/interfaces `PascalCase`; variables/functions `camelCase`; constants
  `UPPER_SNAKE_CASE`; booleans `isX` / `hasX` / `canX`.
- No default exports except where the framework requires them. Named exports elsewhere.
- Server uses NodeNext ESM: relative imports carry a `.js` extension even when
  the source file is `.ts` (e.g. `../config/env.js`).
- TypeScript `strict: true` both sides. No `any`, no `@ts-ignore`, no
  commented-out code, no `console.log` in committed code. `console.error` is
  permitted only in the central error handler for server-side debugging
  (owner decision 2026-12-18). Never log secrets, tokens, env values, medical
  data, or raw duplicate-key details.
- One formatter, configured in the repo. Formatting is not a debate.

### 3.6 API conventions
- REST plural nouns, e.g. `/api/doctors`, `/api/slots`, `/api/appointments`,
  `/api/analytics/operator`, `/api/admin/*`.
- Success bodies are objects: `{ "data": ..., "meta": ... }`.
  Errors: `{ "error": { "code": "...", "message": "..." } }`, no stack traces.
- Validate body, params, and query at the boundary before reaching a service.
- Status codes: `200`, `201`, `204`, `400`, `401` (no session), `403` (wrong
  role), `404`, `409` (slot collision), `422` (validation), `500` (fault only).
- All wire timestamps are ISO-8601 UTC.
- MongoDB `_id` **is** returned in API responses, serialized as a 24-character
  hex string (the standard JSON form of an ObjectId). Do not strip it or rename
  it to `id` — owner decision 2026-12-19. Frontend types declare `_id: string`.
- Never trust client-supplied doctor id/name, fee, status, or identity — derive
  them from the active BetterAuth session server-side.
- The full contract lives in `docs/api-specification.md` (created by DOC-01).

### 3.7 Data and concurrency
- All database access goes through the feature service/model layer.
- Challenge 2 is enforced by a **unique compound index** on
  `(doctorId, date, startTime)` with a partial filter on `status: "Confirmed"`;
  duplicate → `409`.
- Challenge 1 uses MongoDB `$match`, `$group`, `$project` in a dedicated
  analytics endpoint.
- Challenge 4 uses compound multi-field filtering with sorting and server-side
  `.skip()` / `.limit()`.
- Schema changes are documented in `docs/database-design.md` before being applied.

### 3.8 Configuration
- All environment-specific values come from env vars, parsed once at startup.
- Commit `.env.example` (keys only). Never commit `.env`, `.env.local`, keys,
  tokens, or connection strings.
- Client receives only `NEXT_PUBLIC_*` values. Secrets stay on the server.
- Auth secret, DB URI, payment keys, ImgBB key, and AI key are all env-based.

---

## 4. Documentation-first development rules

1. **Docs precede code** for any non-trivial change: a feature, schema change,
   new endpoint, or dependency needs a short written spec in `docs/` first.
2. **Same-change updates.** Docs are updated in the same change as the code.
3. **ADRs for architectural decisions** in `docs/adr/ADR-NNN-title.md`, numbered
   sequentially, using **Context → Options → Decision → Trade-offs → Consequences**.
4. **No undocumented magic.** If a rule, script, or convention is not in docs,
   it does not exist. Add it there first.
5. **Living index.** `docs/README.md` is the table of contents; new docs are
   linked there immediately.
6. **Stale docs are bugs.** Fix contradictions or flag them explicitly.
7. **Keep docs useful, not ceremonial** — short, concrete, example-driven.
   Do not generate filler docs or placeholders to satisfy a rule.

### Planned documents (create as work begins, not all at once)
`PRD.md`, `project-scope.md`, `user-flows.md`,
`development-roadmap.md`, `implementation-backlog.md`,
`requirements-traceability.md`, `getting-started.md`, `testing.md`, and
per-operation specs. PRD, scope, database design, architecture, UI/UX plan and
API specification exist; the remaining ones do not yet.

---

## 5. Security expectations (assignment scope only)

- **Auth:** BetterAuth with MongoDB adapter is the only auth system. Its
  session/JWT mechanism satisfies the requirement's "JWT" wording. Roles are
  stored on the user record and checked server-side. Do not add a second JWT layer.
- **Passwords:** minimum 6 characters, at least one uppercase and one lowercase.
- **Authorization:** authentication and authorization are separate checks.
  `/api/appointments`, `/api/slots`, and `/api/admin/*` must reject unauthenticated
  requests with `401` and wrong-role requests with `403`. Hiding a button in the
  UI is not access control.
- **Derived identity:** doctor id, doctor name, and clinic affiliation are injected
  from the session on slot creation — never accepted from the request body.
- **Secrets:** env vars only; `.env.example` contains keys and no values.
- **Errors:** centralized handler; generic client messages, no stack/DB details.
- **UI:** no `alert()`, `confirm()`, or `prompt()` anywhere — Sonner/toast only.
  No Lorem Ipsum; all content must be realistic medical data.
- **Persistence:** refreshing a private route must keep the auth state (no 404/504
  on route reload in deployment).
- **Do not add** CSRF tokens, rate limits, `helmet`, CSP, or extra auth machinery —
  these are outside the assignment and were not taught in the course.

---

## 6. Testing expectations

- No test runner has been chosen. Do not add Vitest/Jest/Supertest/RTL without
  an approved ADR and owner approval.
- Each operation is verified with: typecheck/build where applicable, a manual
  smoke check of the changed route/page, and the checks listed in that operation's
  spec.
- Critical checks to run before submission: `401`/`403` on protected routes,
  slot collision rejection, payment `success`/`fail`/`cancel` callbacks, and
  hard refresh of a private route on the deployed build.

---

## 7. Rules against unnecessary dependencies and overengineering

1. **YAGNI.** Build only what v1 requires.
2. **No dependency without justification** — state the problem, why existing
   tools fail, footprint, and reuse before adding one.
3. **One tool per job** — no second HTTP client, validator, date library, or CSS
   framework because it is familiar.
4. **Three similar lines are better than a premature abstraction.**
5. **No boilerplate scaffolding for its own sake.** The §3.3 layer set is the ceiling.
6. **No framework/driver switching for convenience** — requires an ADR + approval.
7. **Delete dead code** — unused files, types, and dependencies are removed.
8. **Prefer boring technology.** Correctness beats cleverness in booking.

---

## 8. Decision log

| # | Decision | Note |
| --- | --- | --- |
| 1 | Two packages in one repository, no monorepo tooling | Simplicity; no shared source across packages; owner commits. ADR-001. |
| 2 | Next.js App Router + standalone Express REST API | Independent backend; cost is CORS/config. ADR-001. |
| 3 | TypeScript strict on both sides | Type safety; slightly more setup. |
| 4 | MongoDB Atlas; native driver + `express-validator` | ADR-002 Accepted (OP-002) — no package installed until the install operation. |
| 5 | BetterAuth only (sessions/JWT + roles); no second JWT system | Mentor-confirmed; ADR-003. |
| 6 | Role chosen at signup; operator starts unverified | ADR-004. |
| 7 | Stripe sandbox | Owner decision 2026-12-21; swappable module in `modules/payments`. |
| 8 | Tailwind v4 + emerald/lime tokens + semantic status colors | Owner-approved palette; no new CSS framework. |
| 9 | BetterAuth mounted on Express at `/api/auth/*` | UD-01 resolved by OP-003; ADR-003 amended; no second JWT validator. |
| 10 | Product name is **Nirog** | Owner decision 2026-12-17; replaces the requirement doc's "CareSync" everywhere. |
| 11 | Google OAuth enabled; Google signups default to `patient` | Owner decision 2026-12-18; S-06. `admin` can never be self-registered. |
| 12 | shadcn is the UI component kit | Owner decision 2026-12-19; setup/refactor completed 2026-12-20. **All future UI uses shadcn.** No second kit. |
| 13 | Gemini / Google AI Studio for AI assistant | Owner decision 2026-12-21; `@google/genai` added when the AI module is built. |

---

## 9. Working agreement

- Do not implement features until the relevant docs exist and the decisions
  above are confirmed. Ask when unclear; never guess on scope, API shape, data
  model, or security behavior.
- Never make a major architectural decision unilaterally: explain trade-offs,
  propose options, and get explicit approval first.
- Keep changes focused and reviewable; each change explainable in one paragraph
  referencing its doc.
- **The owner makes all commits.** Agents write files and report changes but
  never run `git add` or `git commit`.

---

## Incremental Development Rules

I am a beginner learning full-stack development. Code must remain
understandable and reviewable.

1. Work on **ONE small operation at a time**.
2. Never implement multiple operations in one response.
3. Before each operation:
   - Explain what will be done and why.
   - Identify the files that will be created or modified.
   - Show a short implementation plan.
4. Wait for my explicit approval before making changes.
5. After implementation:
   - List changed files.
   - Explain important code and decisions in simple language.
   - Explain any new concepts or unfamiliar syntax.
   - Run relevant checks.
   - Report verification results.
6. Stop and wait for my review before starting another operation.
7. Never automatically continue to the next operation.
8. Do not generate large bundles of code or unnecessary abstractions.
9. Prefer simple, readable, maintainable solutions over clever code.
10. Do not skip steps, even if they seem straightforward.
11. **An operation changes one component or one behavior.** A hero image, a
    search form, an animation, and a navbar change are four operations — never
    one. If a request spans more than one, split it into micro-operations and
    list them before any code is written.
12. Show the micro-operation breakdown and get explicit approval for **each**
    step. Approval of a parent feature is not approval of its steps.
13. Never bundle a follow-up into the same response — finish, explain, verify,
    and wait.
14. **No orphan work.** Splitting an operation is never a reason to drop a
    required step. If, during an operation, I discover wiring, cleanup, or a
    follow-up that is needed for the feature to work, I must add it to the
    backlog with an ID **in that same change**, before calling the operation
    done. A "later" note in chat is not enough.
15. **Definition of done** for each operation: the code works, its dependencies
    are wired, any follow-ups are in the backlog, and no new dead code remains.
    If a helper is created but never called, the operation is not done.
16. **Ask before doing a big operation.** If an operation spans more than one
    page, more than one component, both client and server, or needs a new
    dependency, I must first present a 3–6 part breakdown and **ask whether the
    owner wants it split**. Parent approval does not waive this. Do not start
    implementing until the owner answers.

### Learning Rules
- Explain concepts before using unfamiliar patterns.
- Avoid unnecessary one-liners and overly compressed code.
- Do not introduce unfamiliar libraries without explaining their purpose.
- Follow the existing project architecture.
- Do not modify unrelated files.
- If requirements are unclear, ask before proceeding.

### Approval Protocol
Use this cycle:

**PLAN → WAIT FOR APPROVAL → IMPLEMENT ONE OPERATION → EXPLAIN → VERIFY → WAIT FOR NEXT APPROVAL**

My approval applies only to the current operation.
Never interpret it as permission to complete the entire feature.
If the operation is big (rule 16), present the split and ask **before** planning
the individual steps — even if a parent ID was already approved.
If a feature needs several steps, list the micro-operations first, then approve
and implement them **one at a time** — never together.
