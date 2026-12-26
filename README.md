# Nirog

A role-based telehealth and specialist-care booking platform. Patients find
verified specialists, inspect real availability, get AI-guided triage, book
in-person or online consultations, and pay through a sandbox gateway. Operators
manage slots, patient queues, prescriptions, and earnings; admins verify
doctors, manage departments, and audit bookings and revenue.

## Live deployments

| Service | URL |
| --- | --- |
| Client (Next.js) | https://nirogclient.vercel.app |
| Server (Express API) | https://nirogserver.vercel.app |

## Test credentials

Created by `npm run seed` in `server/`:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@nirog.com` | `Admin@123` |
| Doctor / Operator | `doctor@nirog.com` | `Doctor@123` |
| Patient | `patient@nirog.com` | `Patient@123` |

New accounts can self-register as **Patient** or **Doctor / Clinic**; admins
are never self-registered. New doctor accounts start unverified until an admin
approves them.

## Key features

- **Auth & roles** — BetterAuth (sessions/cookies + MongoDB adapter), password
  policy, Google OAuth, role-based middleware (`401` / `403`), suspended
  accounts blocked on all protected routes.
- **Doctor discovery** — compound filtering (department/specialty, location,
  fee range, name), sorting, and server-side pagination
  (`GET /api/doctors`, Challenge 4).
- **Slots & booking** — operator-created slots with a unique compound index
  preventing double-booking (`409`), patient booking and status flow,
  prescriptions and notes, Stripe sandbox payments.
- **Aggregation analytics** — MongoDB `$match` / `$group` / `$project` pipeline
  for operator monthly revenue, appointment volume, and average rating
  (`GET /api/analytics/operator`, Challenge 1); admin platform overview.
- **AI Health Assistant** — patient-only interactive chat (Gemini via
  `@google/genai`) giving triage guidance, a suggested department, real
  verified specialist suggestions, and a permanent medical safety disclaimer.
- **Admin tools** — doctor verification queue, suspend/reactivate, role
  management, department management, booking and transaction audit.
- **Public content** — About Us (vision, mission, advisors, partners, clinical
  standards) and Contact (support ticket form, hotlines, emergency number,
  interactive map).

## Local setup

Two independent packages in one Git repository — no monorepo tooling. Requires
Node.js 20+, npm, and a MongoDB Atlas connection string.

1. **Install dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Configure environment variables**
   - `server/.env` — copy `server/.env.example` and fill in:
     `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`
     (client origin, e.g. `http://localhost:3000`), `CLIENT_ORIGIN`
     (same client origin), `SERVER_ORIGIN`, `GOOGLE_CLIENT_ID`,
     `GOOGLE_CLIENT_SECRET`, `AI_API_KEY`, `AI_MODEL` (required, no fallback),
     optional `IMGBB_API_KEY`, `STRIPE_*`, `PORT`.
   - `client/.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:5000`
     (the Express server origin; `client/next.config.ts` rewrites `/api/*` to
     it so auth cookies stay same-origin).

3. **Seed sample data** (creates the test accounts, doctors, slots, departments)
   ```bash
   cd server && npm run seed
   ```

4. **Run both processes** (two terminals)
   ```bash
   cd server && npm run dev      # Express on PORT (5000 in local setup)
   cd client && npm run dev      # Next.js on http://localhost:3000
   ```

5. **Checks**
   ```bash
   npm run typecheck && npm run lint && npm run build   # in each package
   ```

`GET /api/health` on the server returns `{"data":{"status":"ok"}}`.

## Documentation

- [AGENTS.md](AGENTS.md) — governing rules, architecture, and working agreement
- [docs/README.md](docs/README.md) — documentation index (PRD, scope, UI/UX
  plan, API specification, database design, ADRs, per-operation specs)
- [docs/api-specification.md](docs/api-specification.md) — REST contract
- [docs/testing.md](docs/testing.md) — manual role-by-role test flows
