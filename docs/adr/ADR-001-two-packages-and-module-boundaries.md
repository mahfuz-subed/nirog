# ADR-001 — Two packages and modular server boundaries

**Status: Accepted (owner instruction, 2026-12-17).**

## Context
The assignment asks for a client repository and a server-side repository. The
owner wants one main folder (`nirog/`) containing both, with an Express backend
that follows the modular structure used in the previous project.

## Options
1. **Two independent packages in one repository** — `client/` (Next.js) and
   `server/` (Express), each with its own `package.json`, lockfile, and config;
   HTTP only between them.
2. **Single Next.js full-stack app** — route handlers instead of Express.
3. **Monorepo tooling** — npm workspaces / Turborepo over two packages.

## Decision
Choose **option 1**: two packages inside **one Git repository** at the root,
with `AGENTS.md` and `docs/` also in that repo. No monorepo tooling and no
cross-package source imports. The owner makes all commits.
The server uses the previous project's as-implemented four-file module shape:
`*.model.ts`, `*.service.ts`, `*.controller.ts`, `*.routes.ts` under
`server/src/modules/<feature>/`, plus `config/`, `middlewares/`, `db/`, `app.ts`,
and `server.ts`. `app.ts` exports the app; only `server.ts` calls `listen()`.

## Trade-offs
- **Gain:** backend is independently deployable and testable; REST contract is
  explicit; matches what the owner already knows.
- **Cost:** two processes, two installs, CORS + API URL configuration, no shared types.

## Consequences
- Every endpoint change must update `docs/api-specification.md` in the same change.
- Do not move API logic into Next.js route handlers or Server Actions without
  a new ADR and owner approval.
- Do not add generic `utils/`, `helpers/`, or `common/` folders without a
  documented repeated need.
- Deployment target: Vercel for both `client/` and `server/` (two projects).
