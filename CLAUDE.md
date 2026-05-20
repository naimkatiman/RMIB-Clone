# CLAUDE.md — RMIB Clone

> Project rules for Claude Code sessions. Inherits global rules from `~/.claude/CLAUDE.md`.

## Read first

1. [AGENTS.md](./AGENTS.md) — directory map and navigation hub
2. [BRANDING.md](./BRANDING.md) — IP guardrails. Do not lift assets or legal text from any specific broker.
3. [docs/plans/](./docs/plans/) — current and historical plan docs

## Project context

- Demo landing page mirroring the structural anatomy of a regulated multi-asset broker.
- Stack: Next.js 15 App Router · TypeScript strict · Tailwind v3 · next-intl v3 · Node 20 · Docker.
- Locales: `en` (source of truth), `vi`, `th`, `ar` (RTL).
- Translation pipeline: OpenRouter → `google/gemini-2.5-flash-lite` via `scripts/translate.ts`.
- Original request specified `google/gemini-3.1-flash-lite`; substituted because it does not exist on OpenRouter at the time of writing. Override via `TRANSLATION_MODEL` env var.

## Hard rules for this repo

- **Never write or paste verbatim copy from rmib.com (or any specific broker)** into `content/`, components, or anywhere else. All marketing copy is original. All risk disclosure language is generic regulatory boilerplate written from scratch.
- **Never auto-publish compliance translations.** Every change in `content/compliance/` must clear `_review_required: false` from a human reviewer before merge. `npm run verify-translations` enforces this in CI.
- **Marketing/compliance separation.** Edits to `content/compliance/`, `src/components/compliance/`, or `src/app/[locale]/risk-disclosure/` require compliance team review per `.github/CODEOWNERS`. Do not bundle a compliance change into a marketing commit.
- **No emoji in source.** Use lucide icons for UI. (`lucide-react` is the only icon dependency.)
- **Commit size gate.** No single commit touches more than 15 files or 500 LOC. Phases described in `docs/plans/2026-05-20-rmib-clone-scaffold.md` show the expected split.

## Common tasks

- `npm run dev` — preview at http://localhost:3000
- `npm run typecheck` — verify types before committing
- `npm run translate` — populate non-English locales (needs `OPENROUTER_API_KEY`)
- `npm run verify-translations` — CI gate on unreviewed compliance content
- `docker compose up --build` — boss-demo deploy

## Past mistakes

_(none yet — this section grows as the project does)_

## Deferred

- Real analytics (PostHog/GA) — gated on compliance review of consent UI.
- A/B testing infra.
- Multi-entity routing (per-licence entity disclosure based on visitor geo).
- CMS migration — JSON content store is fine until content team asks for richer authoring.
