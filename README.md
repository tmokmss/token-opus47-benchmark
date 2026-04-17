# Claude Opus 4.6 vs 4.7 Tokenizer Benchmark

Measures how the new tokenizer in **Claude Opus 4.7** changes input-token counts
compared to **Claude Opus 4.6**, across a matrix of realistic workload patterns:

- Prose in 8 languages (en, ja, zh, ko, fr, de, ru, hi)
- Mixed JA/EN tech-blog text and OCR-style invoice text
- Code (Python, TypeScript)
- Structured data (JSON records, JSON Schema, Markdown tables, dense numbers)

Token counts come from the Anthropic API's `messages.countTokens` endpoint, which
returns the exact number of input tokens that would be charged for a real
`messages.create` call. The endpoint itself is billed at $0 per token, so this
benchmark can be re-run freely.

## Headline result

**Overall ratio (4.7 / 4.6): 1.072x** — but the spread by content shape is enormous, and the pattern is clean: **Latin-script languages get hit hard, everything else is essentially unchanged.**

### By prose language

| Language | Avg ratio (4.7 / 4.6) | 4.6 chars/token | 4.7 chars/token |
|---|---|---|---|
| Chinese (zh)   | **1.004x** | 0.92 | 0.92 |
| Hindi (hi)     | **1.005x** | 1.44 | 1.44 |
| Japanese (ja)  | **1.005x** | 0.98 | 0.98 |
| Korean (ko)    | **1.006x** | 0.99 | 0.99 |
| Russian (ru)   | **1.011x** | 2.82 | 2.81 |
| French (fr)    | **1.321x** | 3.40 | 2.56 |
| German (de)    | **1.509x** | 3.13 | 2.10 |
| English (en)   | **1.614x** | 5.20 | 3.30 |

Spread across languages: **0.610** (Chinese 1.004x → English 1.614x).

### By non-prose category

| Category | Avg ratio | Note |
|---|---|---|
| markdown_table  | 1.006x | unchanged |
| json_data       | 1.019x | unchanged |
| ja_ocr_like     | 1.025x | unchanged |
| numbers_dense   | 1.047x | small bump |
| ja_en_mixed     | 1.112x | mixed JA/EN tech blog |
| json_schema     | 1.134x | tool-definition JSON |
| code_typescript | 1.245x | code grows ~25–30% |
| code_python     | 1.295x | code grows ~25–30% |

### Takeaways

- **English-heavy prompts cost ~60% more input tokens on 4.7.** German +51%, French +32%.
- **CJK and other non-Latin scripts (zh/ja/ko/hi/ru) are essentially unchanged** — within 1.1% across the board.
- **Code grows ~25–30%**, consistent with code being mostly English keywords + ASCII punctuation.
- **Structured data (JSON records, Markdown tables, OCR-like text) is essentially unchanged** because the heavy hitters are non-tokenized whitespace and Japanese/Chinese characters.
- Within each category, the ratio is **size-independent** — small/medium/large sit within ~1% of each other. The ratio is a function of *content shape*, not *length*.
- **Operational implication:** if your prompts are English-dominant (e.g. system prompt + tools in English), expect a meaningful input-cost increase on 4.7. If your user content is non-Latin script, you'll see almost no change.

> Run on 2026-04-17 with 48 samples × 2 models = 96 `countTokens` calls.
> Reproduce with `npm run bench` (regenerates `results/raw.csv` and `results/summary.md` locally — both are `.gitignore`d).

## Prerequisites

- Node.js 20.6+ (for `process.loadEnvFile`)
- An `ANTHROPIC_API_KEY` with access to both `claude-opus-4-6` and
  `claude-opus-4-7`. The key must come from an account with a non-zero credit
  balance — `count_tokens` itself is free, but the API gates on balance.

## Setup

```bash
npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env
```

`.env` is `.gitignore`d. You can also export `ANTHROPIC_API_KEY` directly
instead of using a file.

## Run

```bash
npm run bench
```

This walks every `samples/<category>/{small,medium,large}.txt`, calls
`messages.countTokens` against both models, and writes:

- `results/raw.csv` — one row per (sample × model), including `chars_per_token`
- `results/summary.md` — ratio matrix, chars/token table, ranking, top/bottom
  samples, and a brief auto-generated discussion

Concurrency is capped at 10 in-flight requests; the SDK handles retries with
exponential backoff.

## Adding a real production prompt

The `samples/production/` directory is `.gitignore`d. Drop any of the following
files there to have your real prompt measured alongside the synthetic samples:

- `user.txt` — the user message (required for the production sample to be picked up)
- `system.txt` — optional system prompt; included in the `system` field
- `tools.json` — optional tools array; either a top-level array or `{ "tools": [...] }`

When `user.txt` is present, the production sample is measured against both
models and gets its own row in `raw.csv` plus a cost-impact line in
`summary.md`.

## Sample regeneration

Synthetic structured/code/OCR samples come from `scripts/generate-samples.ts`.
Multilingual prose samples are scraped from Wikipedia by
`scripts/fetch-wikipedia.ts`. Either can be re-run independently:

```bash
npx tsx scripts/generate-samples.ts   # synthetic categories
npx tsx scripts/fetch-wikipedia.ts    # *_prose categories from Wikipedia
```

## Project layout

```
src/
  index.ts        # entrypoint
  anthropic.ts    # countTokens wrapper (model IDs, client)
  samples.ts      # walks samples/ and builds payloads
  report.ts       # writes CSV + Markdown summary
samples/
  en_prose/       # English prose (Wikipedia)
  ja_prose/       # Japanese prose
  zh_prose/       # Chinese prose
  ko_prose/       # Korean prose
  fr_prose/       # French prose
  de_prose/       # German prose
  ru_prose/       # Russian prose
  hi_prose/       # Hindi prose
  ja_en_mixed/    # tech-blog-style JA/EN mix
  ja_ocr_like/    # OCR-style invoice/delivery slip
  code_python/
  code_typescript/
  json_data/      # business-data JSON (Japanese fields)
  json_schema/    # Anthropic-tool-use-style JSON schema
  markdown_table/
  numbers_dense/  # SKU + qty + price + date + phone, packed
  production/     # gitignored — drop real prompts here
results/          # gitignored output
scripts/
  generate-samples.ts  # synthetic-category generator
  fetch-wikipedia.ts   # multilingual prose fetcher
```
