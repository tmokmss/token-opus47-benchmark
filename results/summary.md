# Claude Opus 4.6 → 4.7 Tokenizer Benchmark

## Run metadata

- Started: 2026-04-17T13:34:34.591Z
- Finished: 2026-04-17T13:34:37.304Z
- API: Anthropic `messages.countTokens`
- Models:
  - opus-4-6: `claude-opus-4-6`
  - opus-4-7: `claude-opus-4-7`
- Samples measured: 58
- Total tokens (Opus 4.6): 370,113
- Total tokens (Opus 4.7): 404,863
- Overall ratio (4.7 / 4.6): **1.094x**

## 1. Token-count ratio by category × size (4.7 / 4.6)

| category | small | medium | large | n/a | avg |
| --- | --- | --- | --- | --- | --- |
| code_python | 1.295x | 1.294x | 1.294x | — | **1.295x** |
| code_typescript | 1.271x | 1.231x | 1.233x | — | **1.245x** |
| de_prose | 1.515x | 1.526x | 1.486x | — | **1.509x** |
| en_prose | 1.692x | 1.579x | 1.570x | — | **1.614x** |
| fr_prose | 1.312x | 1.317x | 1.335x | — | **1.321x** |
| hi_prose | 1.011x | 1.001x | 1.003x | — | **1.005x** |
| images | — | — | — | 1.838x | **1.838x** |
| ja_en_mixed | 1.098x | 1.120x | 1.119x | — | **1.112x** |
| ja_ocr_like | 1.028x | 1.024x | 1.023x | — | **1.025x** |
| ja_prose | 1.010x | 1.003x | 1.003x | — | **1.005x** |
| json_data | 1.025x | 1.017x | 1.016x | — | **1.019x** |
| json_schema | 1.125x | 1.140x | 1.138x | — | **1.134x** |
| ko_prose | 1.006x | 1.008x | 1.004x | — | **1.006x** |
| markdown_table | 1.015x | 1.002x | 1.000x | — | **1.006x** |
| numbers_dense | 1.056x | 1.044x | 1.042x | — | **1.047x** |
| ru_prose | 1.021x | 1.008x | 1.003x | — | **1.011x** |
| zh_prose | 1.007x | 1.003x | 1.001x | — | **1.004x** |

## 1b. Characters per token (higher = more efficient)

Computed as Σ(chars) / Σ(tokens) across all sizes in the category.

| category | 4.6 chars/tok | 4.7 chars/tok | Δ chars/tok |
| --- | --- | --- | --- |
| code_python | 3.49 | 2.70 | -0.79 |
| code_typescript | 2.85 | 2.31 | -0.54 |
| de_prose | 3.13 | 2.10 | -1.03 |
| en_prose | 5.20 | 3.30 | -1.89 |
| fr_prose | 3.40 | 2.56 | -0.85 |
| hi_prose | 1.44 | 1.44 | -0.00 |
| images | 0.00 | 0.00 | +0.00 |
| ja_en_mixed | 1.70 | 1.52 | -0.18 |
| ja_ocr_like | 1.35 | 1.32 | -0.03 |
| ja_prose | 0.98 | 0.98 | -0.00 |
| json_data | 1.86 | 1.83 | -0.03 |
| json_schema | 4.17 | 3.67 | -0.50 |
| ko_prose | 0.99 | 0.99 | -0.00 |
| markdown_table | 1.26 | 1.26 | -0.00 |
| numbers_dense | 1.63 | 1.56 | -0.07 |
| ru_prose | 2.82 | 2.81 | -0.01 |
| zh_prose | 0.92 | 0.92 | -0.00 |

## 2. Categories ranked by average ratio (ascending)

| rank | category | avg ratio | total 4.6 tokens | total 4.7 tokens |
| --- | --- | --- | --- | --- |
| 1 | zh_prose | 1.004x | 37,653 | 37,708 |
| 2 | hi_prose | 1.005x | 24,964 | 25,032 |
| 3 | ja_prose | 1.005x | 36,443 | 36,553 |
| 4 | markdown_table | 1.006x | 36,381 | 36,411 |
| 5 | ko_prose | 1.006x | 35,570 | 35,729 |
| 6 | ru_prose | 1.011x | 11,787 | 11,835 |
| 7 | json_data | 1.019x | 39,092 | 39,730 |
| 8 | ja_ocr_like | 1.025x | 27,303 | 27,943 |
| 9 | numbers_dense | 1.047x | 21,794 | 22,723 |
| 10 | ja_en_mixed | 1.112x | 20,952 | 23,445 |
| 11 | json_schema | 1.134x | 16,388 | 18,643 |
| 12 | code_typescript | 1.245x | 12,980 | 16,010 |
| 13 | code_python | 1.295x | 10,693 | 13,841 |
| 14 | fr_prose | 1.321x | 10,091 | 13,436 |
| 15 | de_prose | 1.509x | 10,129 | 15,112 |
| 16 | en_prose | 1.614x | 6,903 | 10,857 |
| 17 | images | 1.742x | 10,990 | 19,855 |

## 3. Per-sample extremes

### Top 3 highest ratios

| category | size | sample | 4.6 tokens | 4.7 tokens | ratio |
| --- | --- | --- | --- | --- | --- |
| images | n/a | sq_2048_2048x2048.png | 1,531 | 4,775 | **3.119x** |
| images | n/a | panorama_5x1_2500x500.png | 682 | 1,634 | **2.396x** |
| images | n/a | ultrawide_21x9_2100x900.png | 1,354 | 2,489 | **1.838x** |

### Top 3 lowest ratios

| category | size | sample | 4.6 tokens | 4.7 tokens | ratio |
| --- | --- | --- | --- | --- | --- |
| markdown_table | large | large.txt | 31,479 | 31,489 | **1.000x** |
| zh_prose | large | large.txt | 32,429 | 32,464 | **1.001x** |
| hi_prose | medium | medium.txt | 3,509 | 3,514 | **1.001x** |

## 4. ⚠️  Anomalies (ratio > 2.0 or < 0.8)

| category | size | sample | 4.6 tokens | 4.7 tokens | ratio |
| --- | --- | --- | --- | --- | --- |
| images | n/a | panorama_5x1_2500x500.png | 682 | 1,634 | 2.396x |
| images | n/a | sq_2048_2048x2048.png | 1,531 | 4,775 | 3.119x |

## 5. Discussion

### Language dependence (prose only)

| language | avg ratio (4.7 / 4.6) |
| --- | --- |
| zh | 1.004x |
| hi | 1.005x |
| ja | 1.005x |
| ko | 1.006x |
| ru | 1.011x |
| fr | 1.321x |
| de | 1.509x |
| en | 1.614x |

Spread across languages: **0.610** (`zh` 1.004x → `en` 1.614x).

### Structural dependence

- Structured/dense categories (json_data, json_schema, markdown_table, numbers_dense) average **1.052x**.
- Code categories (Python, TypeScript) average **1.270x**.
- Heaviest growth: `images` (1.742x). Lightest: `zh_prose` (1.004x).
- Spread across all categories: 0.738 — content shape matters more than size.
