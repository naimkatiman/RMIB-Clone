# RMIB Clone — Scaffold Plan

**Date:** 2026-05-20
**Owner:** Naim
**Status:** Active

## Goal

Build a structural clone of a financial-broker / IB landing page with:

1. Four-locale support — English, Vietnamese, Thai, Arabic (RTL) — with auto-detect and manual switcher.
2. Clean separation of compliance content (risk warnings, regulatory disclosures, license blurbs) from marketing content so compliance can edit without touching code.
3. Docker-first repo for reproducible local + boss-demo deploy.
4. Automated translation pipeline using OpenRouter + Google Gemini Flash Lite, with a human-review gate on compliance strings.

## Non-goals

- No scraping or redistribution of rmib.com assets (IP risk).
- No production-grade auth, payments, or KYC flows. Landing demo only.
- No CMS. JSON file content is the source of truth.

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 15 App Router | SSR for SEO + first-paint legal text, mature i18n routing |
| Language | TypeScript strict | Type safety on locale keys + API responses |
| Styling | Tailwind CSS v3 | Boring proven, mature RTL support, fast iteration |
| i18n | `next-intl` v3 | Server + client friendly, namespace-based loading |
| Runtime | Node 20 | LTS, Next.js 15 supported |
| Container | Multi-stage Dockerfile + compose | Reproducible build, standalone output |
| Translation | OpenRouter → `google/gemini-2.5-flash-lite` | Cheap, fast, accurate for short marketing copy |

## Directory layout

```
RMIB Clone/
├── AGENTS.md                            ← deepinit root
├── CLAUDE.md                            ← thin pointer to AGENTS.md
├── README.md                            ← human setup
├── BRANDING.md                          ← asset swap-in checklist + IP note
├── docs/plans/                          ← this file lives here
├── content/
│   ├── AGENTS.md
│   ├── marketing/{en,vi,th,ar}.json     ← marketing team owns
│   └── compliance/{en,vi,th,ar}.json    ← compliance team owns
├── scripts/
│   ├── AGENTS.md
│   └── translate.ts                     ← OpenRouter + Gemini pipeline
├── src/
│   ├── AGENTS.md
│   ├── middleware.ts                    ← next-intl locale detection
│   ├── i18n/{routing,request}.ts
│   ├── app/[locale]/
│   │   ├── layout.tsx
│   │   ├── page.tsx                     ← landing
│   │   └── risk-disclosure/page.tsx     ← full legal page
│   ├── components/layout/               ← Header, Footer, LanguageSwitcher, RegulatoryBar
│   ├── components/marketing/            ← Hero, Trust, AccountTypes, Platforms, CTA
│   └── components/compliance/           ← RiskDisclosure
├── .github/CODEOWNERS                   ← marketing vs compliance review gate
├── Dockerfile + docker-compose.yml
└── package.json + tsconfig.json + next.config.mjs + tailwind.config.ts
```

## Translation pipeline contract

**Input:** `content/{type}/en.json` (source of truth)
**Output:** `content/{type}/{vi,th,ar}.json`
**Cache:** `.translation-hashes.json` — sha1 of each EN key value

**Algorithm:**
1. Load `en.json` for the type
2. Load existing target locale (or empty)
3. For each key: hash source value → compare to cached hash → if changed or missing in target, queue for translation
4. Batch queue (max 20 keys per OpenRouter call) → call model with system prompt: "You are a financial-services translator. Preserve placeholder syntax `{like_this}`. Return JSON only."
5. Merge response into target JSON
6. If `type === 'compliance'`, set `_meta._review_required = true` and `_meta._last_auto_translated = ISO_TIMESTAMP`
7. Write target JSON
8. Update hash cache

**Compliance gate:** `npm run verify-translations` fails CI when any compliance file has `_review_required: true`. Forces human review before shipping legal copy.

## Phasing (one commit per layer, per CLAUDE.md commit-size gate)

| Phase | Commit | Files | Reason for split |
|---|---|---|---|
| 1 | `chore(scaffold): bootstrap Next.js 15 + Tailwind + Docker` | ~10 | Pure tooling, no product code |
| 2 | `feat(i18n): four-locale routing with RTL via next-intl` | ~7 | i18n core wiring |
| 3 | `feat(marketing): landing page sections with original placeholder copy` | ~10 | Marketing surface only |
| 4 | `feat(compliance): risk-disclosure page + separated content store` | ~6 | Compliance surface only |
| 5 | `feat(scripts): OpenRouter translation pipeline with review gate` | ~3 | Tooling |
| 6 | `docs: hierarchical AGENTS.md` | ~4 | Documentation pass |

Note: this scaffold pass writes all files at once because there is no git yet. Phases above are the recommended commit shape once `git init` runs.

## Risks

| Risk | Mitigation |
|---|---|
| IP from any visual likeness to rmib.com | Use original copy, placeholder brand. Document in BRANDING.md. |
| Auto-translation of legal copy ships unreviewed | `_review_required` flag + CI check |
| Locale-specific number/currency formatting drift | `next-intl` formatters used consistently; not hand-rolled |
| Arabic RTL breaks Tailwind layouts | Use `ms-*`/`me-*` logical properties, `dir="rtl"` on html, `rtl:` variants where needed |
| Model `google/gemini-3.1-flash-lite` doesn't exist | Default to `google/gemini-2.5-flash-lite`, env override `TRANSLATION_MODEL` |

## Verification

- `npm run dev` then visit `/`, `/vi`, `/th`, `/ar` — text changes, Arabic flips to RTL
- `npm run build` clean (Next standalone output produced)
- `OPENROUTER_API_KEY=... npm run translate` populates VI/TH/AR JSON
- `npm run verify-translations` exits non-zero if compliance has unreviewed strings
- `docker compose up --build` serves the site on `localhost:3000`

## Deferred (do not implement this pass)

- Real broker integrations (account opening, CRM webhooks)
- Analytics (PostHog/GA) — gated on compliance review of consent UI
- A/B test infra
- CMS migration (out of scope; JSON is fine until content team requests otherwise)
