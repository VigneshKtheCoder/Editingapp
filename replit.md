# AI Video & Photo Editor

A professional AI-powered photo and video editor built with React, TypeScript, Tailwind CSS, and Express. Inspired by DaVinci Resolve, Adobe Premiere, and CapCut — with a built-in AI assistant for natural language editing.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at `/api`)
- `pnpm --filter @workspace/editor run dev` — run the frontend (served at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, react-resizable-panels, Wouter (routing)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (with FK cascades)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for API contracts
- `lib/db/src/schema/` — Drizzle table definitions (projects, clips, media, exports, chat_messages, activity_log)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/editor/src/` — React frontend (pages: Dashboard, Projects, Editor)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas for server-side validation (do not edit)

## Architecture decisions

- **OpenAPI-first:** All API contracts live in `openapi.yaml`; client hooks and server schemas are generated via Orval. Never hand-write types that codegen produces.
- **Non-destructive edits:** All AI-applied edits are stored as structured JSON in `clips.colorGrade`, `clips.effects`, and `clips.keyframes` — never modifying the original media.
- **Project-scoped mutation safety:** AI prompt routes always constrain `targetClipId` to the current `projectId` to prevent cross-project mutations.
- **Cascading deletes:** FK constraints with `onDelete: cascade` on clips, chat_messages, and exports ensure no orphaned data when a project is deleted.
- **Effects catalogue:** Built-in effect presets live in the effects route as a static catalogue (no DB table needed). Real processing would integrate FFmpeg server-side.

## Product

- **Dashboard** (`/`) — workspace overview with stats, recent activity feed, and quick-start buttons
- **Projects** (`/projects`) — filterable grid of all video and photo projects
- **Editor** (`/editor/:id`) — full professional NLE: resizable panels, timeline (multi-track), color grading inspector, AI chat assistant, effects browser, export flow
- **AI assistant** — natural language editing via `/api/projects/:id/ai/prompt` and `/api/projects/:id/ai/chat`; matches prompts to cinematic, vlog, stabilize, slow-motion, noise-reduction, and other operations

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/api-spec/openapi.yaml`, always run `pnpm --filter @workspace/api-spec run codegen` before touching frontend or backend code.
- After changing any `lib/*` package, run `pnpm run typecheck:libs` before checking artifact packages — stale lib declarations cause false type errors.
- Do not add leaf workspace packages (`artifacts/*`) to root `tsconfig.json` references.
- The API is served at `/api` prefix; do not use root-relative URLs in frontend code.
