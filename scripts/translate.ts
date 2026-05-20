/**
 * Translate content/{type}/en.json → content/{type}/{vi,th,ar}.json via OpenRouter.
 *
 * Usage:
 *   tsx scripts/translate.ts                     # all types, all target locales
 *   tsx scripts/translate.ts --type marketing    # marketing only
 *   tsx scripts/translate.ts --type compliance   # compliance only (still gates with _review_required)
 *   tsx scripts/translate.ts --locale vi         # single target locale
 *   tsx scripts/translate.ts --check             # exit non-zero if any compliance file has _review_required: true
 *   tsx scripts/translate.ts --force             # ignore hash cache, retranslate everything
 *
 * Required env:
 *   OPENROUTER_API_KEY
 * Optional env:
 *   TRANSLATION_MODEL       (default: google/gemini-2.5-flash-lite)
 *   OPENROUTER_APP_URL
 *   OPENROUTER_APP_NAME
 */

import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SOURCE_LOCALE = 'en';
const TARGET_LOCALES = ['vi', 'th', 'ar'] as const;
type TargetLocale = (typeof TARGET_LOCALES)[number];

const CONTENT_TYPES = ['marketing', 'compliance'] as const;
type ContentType = (typeof CONTENT_TYPES)[number];

const LOCALE_NAMES: Record<TargetLocale, string> = {
  vi: 'Vietnamese',
  th: 'Thai',
  ar: 'Arabic',
};

const HASH_CACHE_PATH = path.join(ROOT, '.translation-hashes.json');
const MODEL = process.env.TRANSLATION_MODEL ?? 'google/gemini-2.5-flash-lite';
const BATCH_SIZE = 20;

type Args = {
  type?: ContentType;
  locale?: TargetLocale;
  check: boolean;
  force: boolean;
};

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const args: Args = { check: false, force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') args.check = true;
    else if (a === '--force') args.force = true;
    else if (a === '--type') args.type = argv[++i] as ContentType;
    else if (a === '--locale') args.locale = argv[++i] as TargetLocale;
  }
  return args;
}

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

async function readJson<T = Json>(p: string): Promise<T> {
  const text = await fs.readFile(p, 'utf8');
  return JSON.parse(text) as T;
}

async function writeJson(p: string, data: unknown): Promise<void> {
  await fs.writeFile(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function hashValue(v: string): string {
  return createHash('sha1').update(v).digest('hex').slice(0, 16);
}

// Walk JSON, calling visit on every leaf string. Skips keys starting with `_`.
function walkStrings(
  obj: Json,
  visit: (path: string[], value: string) => string | null,
  pathParts: string[] = [],
): Json {
  if (typeof obj === 'string') {
    const replaced = visit(pathParts, obj);
    return replaced ?? obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((v, i) => walkStrings(v, visit, [...pathParts, String(i)])) as Json[];
  }
  if (obj && typeof obj === 'object') {
    const result: Record<string, Json> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k.startsWith('_')) {
        // Pass-through for metadata (_meta, _review_required, etc.)
        result[k] = v as Json;
        continue;
      }
      result[k] = walkStrings(v as Json, visit, [...pathParts, k]);
    }
    return result;
  }
  return obj;
}

function collectStrings(obj: Json): Array<{ path: string[]; value: string }> {
  const out: Array<{ path: string[]; value: string }> = [];
  walkStrings(obj, (p, v) => {
    out.push({ path: p, value: v });
    return null;
  });
  return out;
}

function setAtPath(obj: Record<string, Json>, p: string[], value: Json): void {
  let cursor: Record<string, Json> = obj;
  for (let i = 0; i < p.length - 1; i++) {
    const key = p[i];
    const next = cursor[key];
    if (typeof next !== 'object' || next === null || Array.isArray(next)) {
      cursor[key] = {};
    }
    cursor = cursor[key] as Record<string, Json>;
  }
  cursor[p[p.length - 1]] = value;
}

function getAtPath(obj: Json, p: string[]): Json | undefined {
  let cursor: Json = obj;
  for (const key of p) {
    if (typeof cursor !== 'object' || cursor === null || Array.isArray(cursor)) return undefined;
    cursor = (cursor as Record<string, Json>)[key];
    if (cursor === undefined) return undefined;
  }
  return cursor;
}

async function callOpenRouter(
  items: Array<{ id: string; text: string }>,
  targetLanguage: string,
  contentType: ContentType,
): Promise<Record<string, string>> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is required');

  const audience =
    contentType === 'compliance'
      ? 'regulatory disclosures for a retail financial-services website. Use formal register. Do not soften or weaken risk language. Preserve numerical figures and brand placeholders exactly.'
      : 'marketing copy for a retail financial-services website. Keep tone professional, concise, and consistent with regulated broker communications.';

  const systemPrompt = [
    `You are a professional translator localising ${audience}`,
    `Translate every input string into ${targetLanguage}.`,
    `Preserve any placeholder syntax such as {variable_name} and ICU message format verbatim.`,
    `Preserve currency amounts and unit suffixes (e.g. "$10", "0.0 pips") exactly.`,
    `Return ONLY a JSON object whose keys match the input ids and whose values are the translated strings. No commentary, no extra fields.`,
  ].join(' ');

  const userPayload = JSON.stringify(
    Object.fromEntries(items.map((it) => [it.id, it.text])),
    null,
    2,
  );

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.OPENROUTER_APP_URL ?? 'http://localhost:3000',
      'X-Title': process.env.OPENROUTER_APP_NAME ?? 'rmib-clone',
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPayload },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenRouter ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenRouter returned no content');

  try {
    return JSON.parse(content) as Record<string, string>;
  } catch {
    throw new Error('OpenRouter response was not valid JSON:\n' + content);
  }
}

async function loadHashes(): Promise<Record<string, Record<string, string>>> {
  try {
    return await readJson<Record<string, Record<string, string>>>(HASH_CACHE_PATH);
  } catch {
    return {};
  }
}

async function saveHashes(h: Record<string, Record<string, string>>): Promise<void> {
  await writeJson(HASH_CACHE_PATH, h);
}

async function translateOne(
  type: ContentType,
  targetLocale: TargetLocale,
  source: Json,
  args: Args,
  hashes: Record<string, Record<string, string>>,
): Promise<{ updated: number; total: number }> {
  const targetPath = path.join(ROOT, 'content', type, `${targetLocale}.json`);
  const existing = (await readJson<Json>(targetPath).catch(() => ({} as Json))) as Record<
    string,
    Json
  >;

  const cacheKey = `${type}:${targetLocale}`;
  const cache = hashes[cacheKey] ?? {};

  const sourceStrings = collectStrings(source);
  const toTranslate: Array<{ id: string; path: string[]; text: string }> = [];

  for (const { path: p, value } of sourceStrings) {
    const id = p.join('.');
    const h = hashValue(value);
    const hadKey = getAtPath(existing, p) !== undefined;
    const hashMatches = cache[id] === h;

    if (!args.force && hadKey && hashMatches) continue;
    toTranslate.push({ id, path: p, text: value });
  }

  const total = sourceStrings.length;
  if (toTranslate.length === 0) {
    console.log(`  ${type}/${targetLocale}: nothing to translate (${total} keys cached)`);
    return { updated: 0, total };
  }

  console.log(`  ${type}/${targetLocale}: translating ${toTranslate.length} of ${total} keys...`);

  const result: Record<string, Json> = JSON.parse(JSON.stringify(existing));

  for (let i = 0; i < toTranslate.length; i += BATCH_SIZE) {
    const batch = toTranslate.slice(i, i + BATCH_SIZE);
    const translated = await callOpenRouter(batch, LOCALE_NAMES[targetLocale], type);
    for (const item of batch) {
      const out = translated[item.id];
      if (typeof out !== 'string') {
        console.warn(`    missing translation for ${item.id}, leaving source value`);
        setAtPath(result, item.path, item.text);
        continue;
      }
      setAtPath(result, item.path, out);
      cache[item.id] = hashValue(item.text);
    }
  }

  // Mark compliance output as requiring human review.
  const nowIso = new Date().toISOString();
  const meta = (result._meta as Record<string, Json> | undefined) ?? {};
  meta._last_auto_translated = nowIso;
  meta._auto_model = MODEL;
  if (type === 'compliance') {
    meta._review_required = true;
    meta._last_human_reviewed = (meta._last_human_reviewed as string | null) ?? null;
  }
  result._meta = meta;

  await writeJson(targetPath, result);
  hashes[cacheKey] = cache;

  return { updated: toTranslate.length, total };
}

async function runCheck(): Promise<number> {
  let failures = 0;
  for (const locale of TARGET_LOCALES) {
    const p = path.join(ROOT, 'content', 'compliance', `${locale}.json`);
    const file = await readJson<Record<string, Json>>(p).catch(() => null);
    if (!file) {
      console.error(`compliance/${locale}.json: missing`);
      failures++;
      continue;
    }
    const meta = file._meta as Record<string, Json> | undefined;
    if (meta?._review_required === true) {
      console.error(`compliance/${locale}.json: _review_required is true — human review needed`);
      failures++;
    }
  }
  if (failures === 0) console.log('All compliance content reviewed.');
  return failures;
}

async function main() {
  const args = parseArgs();

  if (args.check) {
    const failures = await runCheck();
    process.exit(failures === 0 ? 0 : 1);
  }

  const types: ContentType[] = args.type ? [args.type] : [...CONTENT_TYPES];
  const targets: TargetLocale[] = args.locale ? [args.locale] : [...TARGET_LOCALES];

  console.log(`Using model: ${MODEL}`);
  console.log(`Types: ${types.join(', ')}`);
  console.log(`Targets: ${targets.join(', ')}`);

  const hashes = await loadHashes();

  for (const type of types) {
    const sourcePath = path.join(ROOT, 'content', type, `${SOURCE_LOCALE}.json`);
    const source = await readJson<Json>(sourcePath);
    for (const locale of targets) {
      await translateOne(type, locale, source, args, hashes);
    }
  }

  await saveHashes(hashes);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
