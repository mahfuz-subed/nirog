# SPECIALTY-SEARCH — Partial-matching specialty search (API + filters + hero)

> **Status: Approved 2026-12-25 (owner reversed OP-014 and requested partial
> regex matching + a specialty field in the doctor search section).**
> Governing rules: `../../AGENTS.md`. Challenge 4: `../PRD.md` FR-43.

## Parts 2–5 (implemented together by owner approval)

1. **API (`SPECIALTY-API`)** — `GET /api/doctors` accepts optional `specialty`.
   `buildDoctorFilter()` normalizes it (lowercase, whitespace → `-`) and adds
   `{ department: { $regex: escapeRegex(value), $options: "i" } }`, so
   `cardio` matches `cardiology`, `medicine` matches `general-medicine`, and
   `Cardiology` matches `cardiology`. Regex metacharacters are escaped.
   Exact `department` (from department-card links) takes precedence when both
   are supplied. `client/src/api/doctors.ts` gains `specialty?: string`.
2. **Doctor search section (`SPECIALTY-FILTER-UI`)** — `DoctorFilters` merges
   Specialty and Department into a single **"Specialty"** text input (partial
   regex matching; no separate Department Select, no "(partial match)" label).
   It displays `value.specialty ?? value.department` and clears `department` on
   edit; `/doctors` reads `?specialty=` into `query.specialty` (no longer
   aliased to `q`) and passes it to `searchDoctors()`. Department-card links
   `?department=<slug>` still filter via the exact server parameter.
3. **Hero (`HERO-SPECIALTY-SEARCH`)** — hero search bar replaces "Doctor name"
   with "Specialty" and pushes `/doctors?specialty=<value>&city=<value>`
   (exact owner-approved layout: two fields, Specialty + City).
4. **Verification** — server/client typecheck, lint, build; live API regex
   checks (`cardio`, `medicine`, regex-special chars); browser check of hero
   submit → `/doctors?specialty=…` and the filter field.

## Smoke checks

1. `GET /api/doctors?specialty=cardio` → only `cardiology` doctors;
   `?specialty=medicine` → `general-medicine`; `?specialty=.*` → 0 results
   (escaped); `?specialty=Cardiology` → `cardiology` (case-insensitive).
2. Hero search "cardio" + "dhaka" → `/doctors?specialty=cardio&city=dhaka`
   with filtered results.
3. `/doctors` specialty filter input updates results and reads `?specialty=`.
