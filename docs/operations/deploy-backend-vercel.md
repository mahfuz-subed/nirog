# DEPLOY-a (backend) — Vercel serverless config for Express API

> **Status: Approved 2026-12-25 (owner asked to prepare backend using the
> PizzaHub `vercel.json` pattern).**
> Governing rules: `../../AGENTS.md`. Deployment topology: `../architecture.md` §7.

## Pattern (from owner's `mahfuz-subed/pizzahub-server`)

`pizzahub-server/vercel.json` uses Vercel Build Output API v2:
```json
{ "version": 2, "builds": [{ "src": "index.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "index.js" }] }
```
`@vercel/node` is Vercel's own builder (no npm install needed). For Nirog's
compiled TypeScript server the equivalent target is
`dist/vercel-handler.js`, produced by `npm run build` (`tsc -p tsconfig.build.json`).

## Files

- `server/src/vercel-handler.ts` — `import { app } from "./app.js"; export default app;`
  Express `app` is already a `(req, res)` handler, and `app.ts` deliberately has
  no `listen()` (ADR-001 / `architecture.md` §7), so it fits `@vercel/node`.
  `server.ts` stays unchanged for local `npm run dev` / `npm start`.
- `server/vercel.json` — `version: 2`, `buildCommand: "npm run build"`,
  `builds` → **`src/vercel-handler.ts`** with `@vercel/node`, `routes`
  `/(.*)` → `/src/vercel-handler.ts` (Express owns `/api/*` plus the JSON 404
  handler).
- **Fix 2026-12-25 ("the page doesn't exist" on Vercel):** the first version
  pointed `builds`/`routes` at compiled `dist/vercel-handler.js`. With legacy
  `builds`, Vercel does not reliably run the `package.json` `build` script, so
  `dist/` did not exist in the deployment and every path 404'd. Pointing
  `@vercel/node` at the TypeScript source lets Vercel compile it directly
  (`"type": "module"` + `"module": "NodeNext"` in our config supports ESM and
  top-level await); `buildCommand` is kept explicit for `dist/` diagnostics.

## Vercel project settings (Root Directory = `server`)

- Build command: `npm run build` (auto-detected from `package.json`).
- Environment variables (all server-side): `MONGODB_URI`, `BETTER_AUTH_SECRET`,
  `BETTER_AUTH_URL` (deployed client URL), `GOOGLE_CLIENT_ID`,
  `GOOGLE_CLIENT_SECRET`, `CLIENT_ORIGIN` (deployed client URL),
  `SERVER_ORIGIN` (deployed server URL), `STRIPE_SECRET_KEY`, `AI_API_KEY`,
  `AI_MODEL` (required, no default), `IMGBB_API_KEY`, optional `PORT`.
- Google OAuth authorized redirect URI:
  `https://<server-domain>/api/auth/callback/google`; authorized JS origin:
  `https://<client-domain>`.

## Smoke checks

1. `npm run typecheck`, `npm run lint`, `npm run build` pass; `dist/vercel-handler.js` exists.
2. Importing `dist/vercel-handler.js` and serving its default export on a local
   HTTP server: `GET /api/health` → `200`, unauthenticated `GET /api/admin/users`
   → `401` (no `listen()` called by the handler itself).
3. Live Vercel deployment verification is `DEPLOY-b/c` (requires owner's Vercel
   project + env vars). Opening the backend origin `/` returns
   `{ "data": { "status": "ok", "service": "nirog-api" } }`; `/api/health`
   returns `{ "data": { "status": "ok" } }`.
