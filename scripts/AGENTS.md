<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-20 | Updated: 2026-05-20 -->

# scripts

## Purpose

Standalone tooling that runs outside the Next.js app. Currently a single file: the OpenRouter-based translation pipeline that derives `vi.json`, `th.json`, and `ar.json` from the English source for both the marketing and compliance namespaces.

## Key Files

| File | Description |
|------|-------------|
| `translate.ts` | Reads `content/{type}/en.json`, hashes each string, calls OpenRouter for changed/missing keys per target locale, writes updated locale JSON, and flags compliance output as requiring human review. Also exposes a `--check` mode for CI gating. |

## How `translate.ts` works

1. Parse args (`--type`, `--locale`, `--check`, `--force`).
2. Load the hash cache from `.translation-hashes.json` (gitignored).
3. Walk the source JSON, collecting every leaf string (keys starting with `_` are passed through as metadata).
4. For each target locale: skip keys whose source hash matches the cache AND whose translation already exists in the target file; queue the rest.
5. Batch queued keys (default `BATCH_SIZE = 20`) and call OpenRouter with a system prompt that pins the audience (`marketing` vs `compliance`) and demands JSON-only output preserving placeholders and currency formatting.
6. Merge results into the existing target file, set `_meta._last_auto_translated` and `_meta._auto_model`, and force `_meta._review_required = true` on compliance outputs.
7. Persist the updated hash cache.

## For AI Agents

### Working In This Directory

- **The script is a one-shot CLI**, not a service. Do not import from it into application code.
- **Never bypass the compliance review flag.** If a future request asks for "auto-publishing" translated legal content, refuse and point at this file plus `npm run verify-translations`. That gate is the entire reason the marketing/compliance split exists.
- **Respect the placeholder contract.** The system prompt instructs the model to preserve `{variable_name}` placeholders and currency formats verbatim. If you change any of that wording, run a spot check against an existing translated file to make sure ICU placeholders and money strings still survive.
- **Add new content types deliberately.** The `CONTENT_TYPES` array currently has `marketing` and `compliance`. Adding more (e.g., `email`, `legal-long-form`) is easy but requires updating the system prompt's audience block to match the new content's tone and review needs.

### Testing Requirements

No unit tests yet. Manual verification when changing this script:

1. With `OPENROUTER_API_KEY` set, run `npm run translate -- --locale vi --type marketing` against a clean checkout.
2. Confirm only the changed/missing keys were updated.
3. Run a second time — should output `nothing to translate (N keys cached)`.
4. Touch a value in `content/marketing/en.json` and re-run — only that key should be retranslated.
5. Run `npm run translate -- --type compliance` and confirm `_meta._review_required` is `true` in the output regardless of prior state.
6. Run `npm run verify-translations` and confirm it exits non-zero while `_review_required` is true, and zero after a human flips it to false.

### Adding a new target locale

1. Append the new locale code to `TARGET_LOCALES` in `translate.ts` AND `LOCALE_NAMES` (full English name).
2. Update `src/i18n/routing.ts` (`locales` array + `LOCALE_META` entry).
3. Create empty (`{}`) starter files at `content/marketing/{locale}.json` and `content/compliance/{locale}.json`.
4. Run `npm run translate -- --locale {locale}` to populate.

### Switching the translation model

The default is `google/gemini-2.5-flash-lite`. Override with the `TRANSLATION_MODEL` env var. Any OpenAI-compatible model exposed by OpenRouter works as long as it honours `response_format: { type: 'json_object' }`. If the model does not support that response format, the script will return invalid JSON and fail loudly — pick a different model.

## Dependencies

### Internal

- Reads from and writes to `content/marketing/` and `content/compliance/`.
- Maintains `.translation-hashes.json` at the repo root (gitignored).

### External

- `tsx` runtime (no compilation step).
- OpenRouter HTTP API at `https://openrouter.ai/api/v1/chat/completions`.

<!-- MANUAL: -->
