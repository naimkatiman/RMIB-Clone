# RMIB Clone

A structural clone of a regulated multi-asset broker landing page. Demo target, not production.

**What this is:** original placeholder marketing site with four-locale support (English, Vietnamese, Thai, Arabic with RTL), strict separation between marketing and compliance content, Docker-first repo, and an OpenRouter-powered translation pipeline.

**What this isn't:** a copy of any specific broker's brand, assets, or legal text. See [BRANDING.md](./BRANDING.md) before showing this to anyone external.

## Quick start

Requirements: Node 20+, npm. Docker optional.

```bash
cp .env.example .env.local         # fill in OPENROUTER_API_KEY when you want to run translation
npm install
npm run dev
```

Open:
- http://localhost:3000/en
- http://localhost:3000/vi
- http://localhost:3000/th
- http://localhost:3000/ar  (Arabic — page flips to RTL)

The bare URL `/` is auto-routed to the visitor's `Accept-Language` match, or `/en` as fallback. Manual switching uses the language picker in the header. The choice is persisted in a `NEXT_LOCALE` cookie.

## Docker

```bash
docker compose up --build
```

Serves the standalone Next build on http://localhost:3000.

## Deploy to Railway

Railway builds the `Dockerfile` directly and reads `railway.toml` for the deploy config (health check at `/api/health`, restart policy, replicas).

### One-time setup

1. Make this a git repo and push to GitHub (Railway pulls from there):
   ```powershell
   cd "d:\Web Fize\RMIB Clone"
   git init
   git add .
   git commit -m "chore: initial scaffold"
   gh repo create rmib-clone --private --source=. --remote=origin --push
   ```
   (If you don't use `gh`, create an empty private repo on github.com and `git remote add origin <url>` + `git push -u origin main` manually.)
2. Go to https://railway.com → **New Project** → **Deploy from GitHub repo** → pick `rmib-clone`.
3. Railway will detect `Dockerfile` + `railway.toml` and start the first build.

### Environment variables to set in the Railway UI

Set under **Variables** on the service before the first deploy:

| Variable | Value | Required? |
|---|---|---|
| `NEXT_PUBLIC_BRAND_NAME` | Your demo brand name (e.g. `Placeholder Broker`) | yes — baked into the build |
| `NEXT_PUBLIC_SITE_URL` | The Railway-assigned URL once known (e.g. `https://rmib-clone.up.railway.app`) | yes — set after first deploy, then redeploy |
| `OPENROUTER_API_KEY` | Your OpenRouter key | only if you'll run `npm run translate` from Railway's shell |
| `TRANSLATION_MODEL` | `google/gemini-2.5-flash-lite` (default) | optional override |

`NEXT_PUBLIC_*` variables are baked into the client bundle at build time. There is a chicken-and-egg with `NEXT_PUBLIC_SITE_URL`:
1. First deploy with a placeholder.
2. Note the URL Railway assigns under **Settings → Networking → Public Networking**.
3. Update `NEXT_PUBLIC_SITE_URL` to that URL.
4. Trigger a redeploy.

### Custom domain

In Railway: **Settings → Networking → Custom Domain** → add your domain → copy the CNAME target into your DNS provider. Railway issues the TLS cert automatically.

### Verification

After deploy:
- `https://<your-railway-url>/api/health` returns `{ "status": "ok", ... }`
- `https://<your-railway-url>/` redirects to a locale (`/en`, `/vi`, `/th`, or `/ar`) based on the visitor's `Accept-Language` header
- Header language picker switches between locales and persists in the `NEXT_LOCALE` cookie
- `https://<your-railway-url>/ar` flips to RTL

### Logs and troubleshooting

- Build logs and runtime logs both live on the **Deployments** tab.
- If the container won't start, check that `EXPOSE 3000` matches what Railway probes — Railway respects `$PORT` since the Dockerfile sets `ENV PORT=3000` and Next reads it at runtime. Railway can override `PORT`; Next will honour it automatically.
- If the health check fails after deploy, check `/api/health` directly; if that returns 200 but the dashboard shows red, raise `healthcheckTimeout` in `railway.toml`.

### Don't push secrets

`.env.local` is gitignored. Do not commit `OPENROUTER_API_KEY` or any credential — set them only in the Railway dashboard.

## Translation pipeline

English (`content/{type}/en.json`) is the single source of truth. Non-English locales are derived.

```bash
# All types, all target locales
npm run translate

# Marketing only
npm run translate:marketing

# Compliance only — auto-flagged for human review on completion
npm run translate:compliance

# CI gate: fails if any compliance file still has _review_required: true
npm run verify-translations
```

Behaviour:
- Only re-translates keys whose source value hashed differently from last run (cache: `.translation-hashes.json`, gitignored).
- Compliance output is **always** marked `_review_required: true` after auto-translation. A human reviewer flips it to `false` once verified.
- Defaults to `google/gemini-2.5-flash-lite` via OpenRouter. Override with `TRANSLATION_MODEL=...` env var.

> **Note on the model name.** The original request specified `google/gemini-3.1-flash-lite`, which does not exist on OpenRouter at the time of writing. The closest cheap-and-fast Gemini variant is `google/gemini-2.5-flash-lite` (or fall back to `google/gemini-2.0-flash-lite-001`). Swap the env var when the desired model becomes available.

## Compliance separation

The whole point of `content/marketing/` vs `content/compliance/` is review ownership:

- `/content/marketing/` is owned by the marketing team. Change without legal review.
- `/content/compliance/` is owned by compliance + legal. Code review enforced via [`.github/CODEOWNERS`](./.github/CODEOWNERS).
- `/src/app/[locale]/risk-disclosure/` and `/src/components/compliance/` likewise gate-kept.

Auto-translation never decides what compliance content says — it only proposes a translation that a human then signs off.

## Directory layout

```
.
├── content/                 marketing & compliance JSON, per locale
├── src/
│   ├── i18n/                next-intl routing + request config
│   ├── middleware.ts        locale detection
│   ├── app/[locale]/        App Router pages (landing + risk-disclosure)
│   └── components/          layout / marketing / compliance
├── scripts/translate.ts     OpenRouter translation pipeline
├── docs/plans/              implementation plan docs
├── BRANDING.md              asset swap-in checklist + IP guardrails
├── CLAUDE.md                guidance for Claude Code sessions
└── AGENTS.md                deepinit root — start here when navigating with an agent
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Next dev server on :3000 |
| `npm run build` | Production build with standalone output |
| `npm run start` | Serve the production build |
| `npm run typecheck` | tsc --noEmit |
| `npm run lint` | Next lint |
| `npm run translate` | Auto-translate all non-English content from EN |
| `npm run translate:marketing` | Translate marketing namespace only |
| `npm run translate:compliance` | Translate compliance namespace only (review required) |
| `npm run verify-translations` | CI gate for unreviewed compliance content |

## Adding a locale

1. Append the locale code to `routing.locales` in `src/i18n/routing.ts`.
2. Add an entry to `LOCALE_META` with `label`, `native`, and `dir`.
3. Create `content/marketing/{locale}.json` and `content/compliance/{locale}.json` — copy the English structure to start.
4. Run `npm run translate -- --locale {locale}` to populate.
5. For an RTL locale, set `dir: 'rtl'` in `LOCALE_META` — Tailwind `rtl:` variants and logical properties handle the layout automatically.

## Adding a new content section

1. Add the keys to `content/marketing/en.json` (or `content/compliance/en.json`).
2. Build the component that reads them via `useTranslations('marketing')` or `useTranslations('compliance')`.
3. Mount the component in `src/app/[locale]/page.tsx`.
4. Run `npm run translate` to propagate to other locales.

## License

Source code: MIT (this repo's own code).
Content under `content/`: original placeholder text intended to be replaced before any external use.
Logos, screenshots, and any brand assets you drop into `public/`: their own licences — you are responsible for sourcing them legitimately.
