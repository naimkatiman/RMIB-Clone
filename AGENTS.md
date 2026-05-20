<!-- Generated: 2026-05-20 | Updated: 2026-05-20 -->

# RMIB Clone

## Purpose

Demo landing page that structurally mirrors the anatomy of a regulated multi-asset broker website. Four-locale support (English, Vietnamese, Thai, Arabic with RTL), strict separation between marketing and compliance content, OpenRouter-powered translation pipeline, Docker-first deploy.

This is a **demo for internal stakeholder review**, not a production site. See [BRANDING.md](./BRANDING.md) for the asset and copy swap-in checklist that must be completed before any external use.

## Key Files

| File | Description |
|------|-------------|
| `package.json` | Dependencies and scripts (`dev`, `build`, `translate`, `verify-translations`) |
| `next.config.mjs` | Next.js config with standalone output and security headers, wrapped by next-intl plugin |
| `tsconfig.json` | TypeScript strict mode + path aliases `@/*` and `@content/*` |
| `tailwind.config.ts` | Brand colour tokens, container settings, font family vars (incl. Arabic) |
| `Dockerfile` | Multi-stage build → standalone Node runner |
| `docker-compose.yml` | Local single-service compose for the boss demo |
| `.env.example` | Required env vars including OpenRouter key and translation model override |
| `CLAUDE.md` | Project-specific rules for Claude Code sessions |
| `BRANDING.md` | Asset swap-in checklist and IP guardrails |
| `README.md` | Human-facing setup and operating guide |
| `.github/CODEOWNERS` | Enforces marketing vs compliance review separation |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `src/` | Application source code — App Router, components, i18n, middleware (see `src/AGENTS.md`) |
| `content/` | Marketing and compliance JSON content per locale (see `content/AGENTS.md`) |
| `scripts/` | Translation pipeline and tooling (see `scripts/AGENTS.md`) |
| `docs/` | Plan docs, audits, and architectural notes |
| `public/` | Static assets — currently empty. Drop logos, hero illustrations, favicons here |
| `.github/` | CODEOWNERS for review gating |

## For AI Agents

### Working In This Directory

- **Never reproduce verbatim copy from rmib.com or any specific broker** in components, content JSON, or comments. All copy is original placeholder text.
- All risk disclosure and compliance language is generic regulatory boilerplate written from scratch — not modeled on any specific broker's text.
- When asked to add a new content section, add keys to `content/marketing/en.json` first (source of truth), then build the component, then run `npm run translate`.
- When asked to add a locale, update `src/i18n/routing.ts` AND create `content/{type}/{locale}.json` for both types AND test RTL flag if applicable.
- Use `lucide-react` for icons. Do not introduce other icon packages.
- Server components by default. Add `'use client'` only when interaction or browser APIs are needed (`LanguageSwitcher` is the only client component so far).

### Testing Requirements

This scaffold has no test suite yet — deferred. When tests are added:
- E2E with Playwright for the four-locale switcher and RTL flip on the Arabic route.
- Snapshot of rendered hero across locales.
- Unit test for `scripts/translate.ts` walking and hashing logic.

For now, verification is manual:
- `npm run dev` then click through locales
- `npm run typecheck` before commit
- `npm run verify-translations` before any compliance content ships

### Common Patterns

- **i18n namespaces:** `marketing` and `compliance` are separate next-intl namespaces, merged in `src/i18n/request.ts`. Use `useTranslations('marketing')` or `useTranslations('compliance')` — never mix them in one call.
- **Locale-aware navigation:** Import `Link`, `useRouter`, `usePathname` from `@/i18n/routing`, never from `next/link` or `next/navigation`. The wrapped versions auto-prefix the locale.
- **RTL handling:** Set on `<html>` in the locale layout via `LOCALE_META[locale].dir`. Use `ms-*`/`me-*` margin/padding utilities and `rtl:` variant for direction-specific flips (e.g., `rtl:rotate-180` on arrow icons).
- **Compliance gate:** Any auto-translated compliance content gets `_meta._review_required = true`. `npm run verify-translations` fails CI if any compliance file is still flagged.

### Phasing (commit-size discipline)

The scaffold was created in one pass because there was no prior git history. Going forward, follow `docs/plans/2026-05-20-rmib-clone-scaffold.md` for commit shape: one layer per commit (i18n core, marketing, compliance, scripts, docs), no commit over 15 files or 500 LOC.

## Dependencies

### External

- `next` 15 — App Router, standalone output
- `next-intl` 3 — i18n routing and message provider
- `react` 19 / `react-dom` 19 — required by Next 15
- `lucide-react` — icon set
- `tailwindcss` 3 — utility CSS
- `tsx` — runs the TypeScript translation script without a build step

### External services

- **OpenRouter** at `https://openrouter.ai/api/v1/chat/completions` — used only by `scripts/translate.ts`, never by the running app. Model defaults to `google/gemini-2.5-flash-lite`.

<!-- MANUAL: -->
