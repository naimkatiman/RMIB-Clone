<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-20 | Updated: 2026-05-20 -->

# src

## Purpose

Application source code. Next.js App Router pages under `app/`, shared UI in `components/`, locale routing/config in `i18n/`, and the request-stage middleware that handles locale detection.

## Key Files

| File | Description |
|------|-------------|
| `middleware.ts` | Wraps `next-intl/middleware` to auto-detect, prefix, and persist the visitor's locale. Matcher excludes API routes, Next internals, and files with extensions. |

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `app/` | App Router pages and layouts under `[locale]/` |
| `components/` | Shared UI: `layout/`, `marketing/`, `compliance/` |
| `i18n/` | `routing.ts` (locales + locale-aware Link/router exports) and `request.ts` (loads marketing + compliance namespaces into next-intl) |

## For AI Agents

### Working In This Directory

- **Locale-aware navigation only.** Import `Link`, `useRouter`, `usePathname`, `redirect` from `@/i18n/routing`. Never from `next/link` or `next/navigation` directly — those skip the locale prefix.
- **Server components by default.** Add `'use client'` only when a component needs `useState`, `useEffect`, event handlers, or browser APIs.
- **Use `useTranslations` namespaces:** `'marketing'` and `'compliance'`. Pick the right one based on which content team owns the strings — never read compliance content from a marketing component or vice versa, that defeats the separation gate.
- **Pages must call `setRequestLocale`** at the top to enable static rendering for locale routes.
- **No new icon packages.** Use `lucide-react`.

### Testing Requirements

No test suite yet (deferred). Manual verification:
- Visit `/en`, `/vi`, `/th`, `/ar` — content changes per locale.
- Visit `/ar` — `<html dir="rtl">`, layout mirrors, arrow icons flip via `rtl:rotate-180`.
- Switch via the header dropdown — URL changes, cookie `NEXT_LOCALE` is set, refresh respects it.

### Common Patterns

- **Layout pattern:** `[locale]/layout.tsx` is the root layout. It sets `<html lang dir>`, wraps in `NextIntlClientProvider`, and applies global Tailwind styles. There is no `src/app/layout.tsx` — the middleware redirects any non-locale path to the resolved locale.
- **Section components:** Most marketing components are pure server components that call `useTranslations('marketing')`. The only client component is `LanguageSwitcher.tsx` (needs `useState` for the dropdown and `useParams` for path-preserving locale switch).
- **Path aliases:** `@/` → `src/`, `@content/` → `content/`. Use these instead of relative `../../` chains.

## Dependencies

### Internal

- `content/marketing/{locale}.json` and `content/compliance/{locale}.json` — loaded by `i18n/request.ts` at request time.

### External

- `next` 15 App Router
- `next-intl` 3 — routing, middleware, server + client message providers
- `lucide-react` — icons

<!-- MANUAL: -->
