<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-20 | Updated: 2026-05-20 -->

# content

## Purpose

JSON-based content store. Strict separation between marketing content (any team can edit) and compliance content (legal review gate). English is the source of truth; other locales are derived via the translation pipeline in `scripts/translate.ts`.

## Subdirectories

| Directory | Purpose |
|-----------|---------|
| `marketing/` | Hero, trust strip, account types, platforms, CTAs, footer copy. Owned by marketing team per `.github/CODEOWNERS`. |
| `compliance/` | Regulatory bar, risk disclosure (footer + full page), entity disclosure. Owned by compliance + legal teams per `.github/CODEOWNERS`. |

## Layout

Each subdirectory contains one file per locale:

```
content/
├── marketing/
│   ├── en.json    ← source of truth
│   ├── vi.json
│   ├── th.json
│   └── ar.json
└── compliance/
    ├── en.json    ← source of truth
    ├── vi.json
    ├── th.json
    └── ar.json
```

## For AI Agents

### Working In This Directory

- **Edit `en.json` first**, then run the translation script. Direct edits to non-English files are tolerated for hand polish, but the hash cache will not match — the next translate run may overwrite them unless you also update `.translation-hashes.json`.
- **Compliance edits must clear the review gate.** After any change to `content/compliance/*`, the `_meta._review_required` flag must be set to `false` by a human reviewer (record their identifier in `_meta._reviewed_by`) before merging. `npm run verify-translations` enforces this on CI.
- **Never invent regulatory facts.** Licence numbers, entity names, addresses, supervisory authorities — leave the placeholder text alone unless replacing with content approved by the real compliance/legal team. Misrepresenting regulatory status is the worst possible failure mode of this repo.
- **Preserve key shapes.** All locale files must have the exact same key tree as `en.json`. Missing keys cause runtime errors in next-intl.
- **Preserve `_meta` blocks.** Keys starting with `_` are passed through by `scripts/translate.ts` — use them for metadata, never for user-visible content.

### Meta keys

| Key | Meaning |
|-----|---------|
| `_source_language` | True only in `en.json` files |
| `_owner` | `marketing-team` or `compliance-team` |
| `_review_required` | If `true`, the file fails `npm run verify-translations` (only enforced on compliance) |
| `_last_human_reviewed` | ISO date of the most recent human review |
| `_reviewed_by` | Identifier of the human reviewer |
| `_last_auto_translated` | ISO timestamp set by the translation script |
| `_auto_model` | Model used for the last auto-translation |
| `_direction` | `rtl` for Arabic |
| `_notes` | Free-form notes for the next editor |

### Adding a new content key

1. Add the key to `en.json` (under the appropriate namespace and section).
2. Reference it in the component that needs it via `useTranslations('marketing' | 'compliance')`.
3. Run `npm run translate -- --type {marketing|compliance}` to propagate to other locales.
4. For compliance keys, queue a human reviewer to clear the `_review_required` flag.

## Dependencies

### Internal

- Loaded at request time by `src/i18n/request.ts`.
- Reviewed by `scripts/translate.ts`.

### External

- None at runtime.

<!-- MANUAL: -->
