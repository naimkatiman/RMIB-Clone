# Branding & asset swap-in checklist

This repo ships with **placeholder branding only**. Before you put this in front of any external audience (boss demo included if the boss expects polished branding), you must complete the items below.

## Why this matters

The site structurally resembles a generic regulated-broker landing page. Sections like the regulatory bar, hero, account-type grid, platforms strip, and footer risk disclosure are industry conventions used across many brokers. That structural similarity is fine.

What is **not** fine:

- Copying real RMIB (or any third-party broker's) **assets**: logos, wordmarks, product screenshots, photography, illustrations, animations.
- Copying real **copy verbatim** for marketing or legal text.
- Copying or reusing real **licence numbers, registered company addresses, or supervisory-authority statements**.

Doing any of the above creates trademark, copyright, and — for the regulatory text — material misrepresentation exposure. The misrepresentation risk is the worst one.

## Pre-demo checklist

- [ ] Replace `NEXT_PUBLIC_BRAND_NAME` in `.env.local` with your demo brand name.
- [ ] Replace the placeholder logomark in `src/components/layout/Header.tsx` (currently the first two letters of the brand name in a coloured square) with an SVG you own or have a licence to use. Drop the SVG in `public/logo.svg` and update the import.
- [ ] Drop a hero illustration or screenshot you own/licence in `public/hero/`.
- [ ] Replace the trust-stat numbers in `content/marketing/en.json → trust.*` with figures you can defend if asked to source them. Either use your own numbers, or use clearly indicative placeholders ("100,000+").
- [ ] Replace all `Placeholder Broker` references in copy with your demo brand name. Search: `grep -ri "Placeholder Broker" content src`.
- [ ] Replace the `entity_disclosure` block in every `content/compliance/{locale}.json` file with text approved by your legal/compliance team. Until you do, this block reads as "demo entity — replace before going live" and is intentionally visible on the live site.

## Pre-production checklist (above plus)

- [ ] Compliance team signs off on `content/compliance/en.json` — `_last_human_reviewed` and `_reviewed_by` populated.
- [ ] Each translated compliance file (`vi`, `th`, `ar`) reviewed by a native-speaking legal translator. `_review_required: false` only after that review.
- [ ] `npm run verify-translations` exits zero in CI.
- [ ] Update `next.config.mjs` headers if you add third-party scripts (CSP needs to be added once analytics or chat widgets are introduced).
- [ ] Remove `robots: { index: false, follow: false }` from `src/app/[locale]/layout.tsx` when ready for indexing.
- [ ] Confirm jurisdictions: marketing copy that mentions specific products, leverage ratios, or bonuses must comply with the rules of every territory the entity actually serves.

## What you do not need to swap

- The structural layout (header / hero / account types / platforms / CTA / risk-disclosure footer / regulatory bar). These are industry conventions.
- The icon set (`lucide-react`) — open-source ISC licence.
- The translation pipeline and i18n routing — both are original engineering.

## If the demo recipient asks "why does this look familiar"

The honest answer is: this is the standard anatomy of a regulated broker landing page. We built it from scratch so we can swap brand, copy, and regulatory text without lifting anything from a competitor. The work-of-merit is the multi-locale plumbing, the compliance separation, and the auto-translation pipeline — not the visual mimicry of any one site.
