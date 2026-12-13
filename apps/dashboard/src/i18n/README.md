# AdControl UI translations

Translation catalogs for the AdControl dashboard and the AdControl Learning
(landing, catalog, course player, author studio, docs, legal) surfaces.

**No React components or wiring were changed.** These files are the deliverable:
the app still renders its existing in-code English strings until an i18n layer is
added on top of these catalogs.

## Files

| File | Locale | Language | Direction |
| --- | --- | --- | --- |
| `en.json` | `en` | English (source of truth) | ltr |
| `ru.json` | `ru` | Русский (Russian) | ltr |
| `zh-CN.json` | `zh-CN` | 简体中文 (Simplified Chinese / Mandarin) | ltr |
| `ja.json` | `ja` | 日本語 (Japanese) | ltr |
| `id.json` | `id` | Bahasa Indonesia (Indonesian) | ltr |
| `es.json` | `es` | Español (Spanish) | ltr |

Use `zh-CN` (not `zh`) when wiring a locale resolver: it is the canonical BCP 47
tag for Simplified Chinese.

## Structure

Each file is a single nested JSON object. Top-level keys are namespaces:

`_meta`, `common`, `status`, `roles`, `nav`, `shell`, `auth`, `overview`,
`websites`, `placements`, `campaigns`, `conversions`, `automation`, `seo`,
`optimization`, `email`, `affiliate`, `publishers`, `inquiries`, `crm`,
`analytics`, `audit`, `sandbox`, `settings`, and `learning`.

`learning` contains nested sub-namespaces: `layout`, `home`, `catalog`,
`course`, `auth`, `partners`, `learner`, `author`, `docs`, `legal`.

Keys are semantic camelCase (`status.inReview`, `learning.author.readinessTitle`)
and can be read with a flat path lookup, e.g. `t("campaigns.bodyPlaceholder")`.

## Placeholders

Interpolated values use single-brace tokens and **must be preserved verbatim**
when editing a string:

- `{email}` — account email (shell, learner delete confirmation)
- `{role}` — role name (shell "learning-only" notice)
- `{total}` — campaign count (overview)
- `{version}` — config version (overview)
- `{year}` — copyright year (learning footer)

## What is *not* translated

Only static UI copy lives here. Content that comes from the database or CMS is
out of scope and continues to render in its stored language:

- Course titles, summaries, descriptions, lesson bodies, quiz questions
- Topic, path, and resource names authored in the studio
- Website names, campaign names/creatives, offer titles, publisher names
- User names, emails, notes, inquiry messages, audit log details

## Editing rules

1. Keep the key set identical to `en.json`. Add new keys to `en.json` first.
2. Keep placeholders byte-for-byte identical to the English string.
3. Never translate brand terms: `AdControl`, `AdControl Learning`, `Shopee`.
4. Keep technical identifiers untranslated in prose: `SDK`, `SMTP`, `HTTPS`,
   `CPM`, `CTR`, `CVR`, `UTM`, `robots.txt`, `sitemap.xml`.

## Validation

All six catalogs currently:

- parse as valid JSON
- contain the same **1,269 leaf keys** as `en.json` (0 missing, 0 extra)
- have 0 empty strings
- have 0 placeholder mismatches
- have 0 duplicate keys within an object

Re-run the check after any edit:

```bash
node -e '
const fs=require("fs"); const dir="apps/dashboard/src/i18n/locales";
const flat=(o,p="")=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==="object"&&!Array.isArray(v)?flat(v,p+k+"."):[[p+k,v]]);
const base=Object.fromEntries(flat(JSON.parse(fs.readFileSync(dir+"/en.json","utf8"))));
const bk=Object.keys(base).sort();
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith(".json"))){
  const m=Object.fromEntries(flat(JSON.parse(fs.readFileSync(dir+"/"+f,"utf8"))));
  const mk=Object.keys(m);
  console.log(f, "keys:", mk.length,
    "missing:", bk.filter(k=>!(k in m)).length,
    "extra:", mk.filter(k=>!(k in base)).length,
    "empty:", mk.filter(k=>typeof m[k]==="string"&&!m[k].trim()).length);
}
'
```

Expected: each locale reports `keys: 1269 missing: 0 extra: 0 empty: 0`.
