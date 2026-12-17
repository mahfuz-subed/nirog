# ADR-002 — Data layer and validation approach

**Status: Accepted (owner approval, 2026-12-17). Resolves UD-02. No package is
installed until the separate install operation is approved.**

## Context
MongoDB Atlas is required. Four features depend on the data layer: the
aggregation pipeline (`$match`, `$group`, `$project`), the unique compound slot
index for collision prevention, compound doctor search with `.skip()`/`.limit()`,
and the BetterAuth MongoDB adapter. The previous project ended with the native
MongoDB driver and `express-validator`; Mongoose and Zod were rejected there, but
that decision was for that repository and must be confirmed here.

## Options
1. **Native `mongodb` driver + `express-validator`** — typed document interfaces,
   explicit index definitions, boundary validation in Express middleware.
2. **Mongoose + Zod** — schemas and inferred types, Zod for validation.
3. **Mongoose + `express-validator`** — schemas with Express-native validation.

## Decision
Choose **option 1** to stay consistent with the owner's previous project and to
keep validation Express-native. Store calendar dates as `YYYY-MM-DD` strings and
local `HH:mm` times with explicit Asia/Dhaka metadata; use UTC only for audit
timestamps. Enforce slot uniqueness at the database level with a partial unique
index on `(doctorId, date, startTime)` where `status: "Confirmed"`.

## Trade-offs
- **Gain:** direct control of aggregations and indexes; no ODM abstraction to learn.
- **Cost:** document types and index setup are hand-written; no schema enforcement
  by an ODM.

## Consequences
- `docs/database-design.md` must define collections, types, indexes, and the
  date model before the data operation is implemented.
- No Mongoose/Zod dependency is installed unless the owner changes this decision.
- The BetterAuth MongoDB adapter may use the native driver directly; reconcile
  this in the auth operation.
