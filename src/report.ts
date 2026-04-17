import { writeFileSync, mkdirSync } from "node:fs";
import { stringify } from "csv-stringify/sync";
import { MODELS, type ModelKey } from "./anthropic.ts";
import type { Size } from "./samples.ts";

export interface Result {
  category: string;
  size: Size | "n/a";
  sampleFile: string;
  charCount: number;
  tokens: Partial<Record<ModelKey, number>>;
  errors: Partial<Record<ModelKey, string>>;
}

const RESULTS_DIR = new URL("../results", import.meta.url).pathname;
const RAW_CSV = `${RESULTS_DIR}/raw.csv`;
const SUMMARY_MD = `${RESULTS_DIR}/summary.md`;

const RATIO_TABLE_COLUMNS = ["category", "size", "sample", "4.6 tokens", "4.7 tokens", "ratio"];

export function ensureResultsDir(): void {
  mkdirSync(RESULTS_DIR, { recursive: true });
}

export function writeRawCsv(results: Result[]): void {
  const rows: Record<string, unknown>[] = [];
  for (const r of results) {
    for (const modelKey of Object.keys(MODELS) as ModelKey[]) {
      const tokens = r.tokens[modelKey];
      const cpt =
        typeof tokens === "number" && tokens > 0
          ? (r.charCount / tokens).toFixed(3)
          : "";
      rows.push({
        category: r.category,
        size: r.size,
        sample_file: r.sampleFile,
        char_count: r.charCount,
        model: modelKey,
        input_tokens: tokens ?? "",
        chars_per_token: cpt,
        error: r.errors[modelKey] ?? "",
      });
    }
  }
  const csv = stringify(rows, {
    header: true,
    columns: [
      "category",
      "size",
      "sample_file",
      "char_count",
      "model",
      "input_tokens",
      "chars_per_token",
      "error",
    ],
  });
  writeFileSync(RAW_CSV, csv, "utf8");
}

interface RatioRow {
  category: string;
  size: Size | "n/a";
  sampleFile: string;
  charCount: number;
  t46: number;
  t47: number;
  ratio: number;
}

interface CategoryStats {
  cat: string;
  avg: number;
  t46: number;
  t47: number;
}

function computeRatios(results: Result[]): RatioRow[] {
  const rows: RatioRow[] = [];
  for (const r of results) {
    const t46 = r.tokens["opus-4-6"];
    const t47 = r.tokens["opus-4-7"];
    if (typeof t46 === "number" && typeof t47 === "number" && t46 > 0) {
      rows.push({
        category: r.category,
        size: r.size,
        sampleFile: r.sampleFile,
        charCount: r.charCount,
        t46,
        t47,
        ratio: t47 / t46,
      });
    }
  }
  return rows;
}

function indexBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return map;
}

function fmt(n: number, digits = 3): string {
  return n.toFixed(digits);
}

function ratioRowMd(r: RatioRow, bold = true): string {
  const ratio = bold ? `**${fmt(r.ratio)}x**` : `${fmt(r.ratio)}x`;
  return `| ${r.category} | ${r.size} | ${r.sampleFile} | ${r.t46.toLocaleString()} | ${r.t47.toLocaleString()} | ${ratio} |`;
}

function pushRatioTable(lines: string[], rows: RatioRow[], bold = true): void {
  lines.push(`| ${RATIO_TABLE_COLUMNS.join(" | ")} |`);
  lines.push(`| ${RATIO_TABLE_COLUMNS.map(() => "---").join(" | ")} |`);
  for (const r of rows) lines.push(ratioRowMd(r, bold));
}

export function writeSummaryMd(results: Result[], runMeta: {
  startedAt: string;
  finishedAt: string;
}): void {
  const ratios = computeRatios(results);
  const ratiosByCategory = indexBy(ratios, (r) => r.category);
  const resultsByCategory = indexBy(results, (r) => r.category);

  const totalTokens46 = results.reduce((acc, r) => acc + (r.tokens["opus-4-6"] ?? 0), 0);
  const totalTokens47 = results.reduce((acc, r) => acc + (r.tokens["opus-4-7"] ?? 0), 0);

  const lines: string[] = [];
  lines.push("# Claude Opus 4.6 → 4.7 Tokenizer Benchmark");
  lines.push("");
  lines.push("## Run metadata");
  lines.push("");
  lines.push(`- Started: ${runMeta.startedAt}`);
  lines.push(`- Finished: ${runMeta.finishedAt}`);
  lines.push(`- API: Anthropic \`messages.countTokens\``);
  lines.push(`- Models:`);
  for (const [key, id] of Object.entries(MODELS)) {
    lines.push(`  - ${key}: \`${id}\``);
  }
  lines.push(`- Samples measured: ${results.length}`);
  lines.push(`- Total tokens (Opus 4.6): ${totalTokens46.toLocaleString()}`);
  lines.push(`- Total tokens (Opus 4.7): ${totalTokens47.toLocaleString()}`);
  if (totalTokens46 > 0) {
    lines.push(`- Overall ratio (4.7 / 4.6): **${fmt(totalTokens47 / totalTokens46)}x**`);
  }
  lines.push("");

  lines.push("## 1. Token-count ratio by category × size (4.7 / 4.6)");
  lines.push("");
  const categories = Array.from(ratiosByCategory.keys()).sort();
  const sizes: (Size | "n/a")[] = ["small", "medium", "large", "n/a"];
  const presentSizes = sizes.filter((s) => ratios.some((r) => r.size === s));

  const header = ["category", ...presentSizes, "avg"];
  lines.push(`| ${header.join(" | ")} |`);
  lines.push(`| ${header.map(() => "---").join(" | ")} |`);

  for (const cat of categories) {
    const catRatios = ratiosByCategory.get(cat) ?? [];
    const bySize = new Map(catRatios.map((r) => [r.size, r] as const));
    const cells: string[] = [cat];
    const rowRatios: number[] = [];
    for (const size of presentSizes) {
      const r = bySize.get(size);
      if (r) {
        cells.push(`${fmt(r.ratio)}x`);
        rowRatios.push(r.ratio);
      } else {
        cells.push("—");
      }
    }
    if (rowRatios.length > 0) {
      const avg = rowRatios.reduce((a, b) => a + b, 0) / rowRatios.length;
      cells.push(`**${fmt(avg)}x**`);
    } else {
      cells.push("—");
    }
    lines.push(`| ${cells.join(" | ")} |`);
  }
  lines.push("");

  lines.push("## 1b. Characters per token (higher = more efficient)");
  lines.push("");
  lines.push("Computed as Σ(chars) / Σ(tokens) across all sizes in the category.");
  lines.push("");
  lines.push("| category | 4.6 chars/tok | 4.7 chars/tok | Δ chars/tok |");
  lines.push("| --- | --- | --- | --- |");
  for (const cat of categories) {
    const subset = (resultsByCategory.get(cat) ?? []).filter(
      (r) => typeof r.tokens["opus-4-6"] === "number" && typeof r.tokens["opus-4-7"] === "number",
    );
    if (subset.length === 0) continue;
    const totalChars = subset.reduce((a, r) => a + r.charCount, 0);
    const total46 = subset.reduce((a, r) => a + (r.tokens["opus-4-6"] ?? 0), 0);
    const total47 = subset.reduce((a, r) => a + (r.tokens["opus-4-7"] ?? 0), 0);
    const cpt46 = totalChars / total46;
    const cpt47 = totalChars / total47;
    const delta = cpt47 - cpt46;
    const deltaStr = (delta >= 0 ? "+" : "") + fmt(delta, 2);
    lines.push(`| ${cat} | ${fmt(cpt46, 2)} | ${fmt(cpt47, 2)} | ${deltaStr} |`);
  }
  lines.push("");

  lines.push("## 2. Categories ranked by average ratio (ascending)");
  lines.push("");
  const catAverages: CategoryStats[] = categories
    .map((cat) => {
      const subset = ratiosByCategory.get(cat) ?? [];
      return {
        cat,
        avg: subset.reduce((a, b) => a + b.ratio, 0) / Math.max(1, subset.length),
        t46: subset.reduce((a, b) => a + b.t46, 0),
        t47: subset.reduce((a, b) => a + b.t47, 0),
      };
    })
    .sort((a, b) => a.avg - b.avg);

  lines.push("| rank | category | avg ratio | total 4.6 tokens | total 4.7 tokens |");
  lines.push("| --- | --- | --- | --- | --- |");
  catAverages.forEach((row, i) => {
    lines.push(
      `| ${i + 1} | ${row.cat} | ${fmt(row.avg)}x | ${row.t46.toLocaleString()} | ${row.t47.toLocaleString()} |`,
    );
  });
  lines.push("");

  lines.push("## 3. Per-sample extremes");
  lines.push("");
  const sortedAsc = [...ratios].sort((a, b) => a.ratio - b.ratio);
  const sortedDesc = [...ratios].sort((a, b) => b.ratio - a.ratio);

  lines.push("### Top 3 highest ratios");
  lines.push("");
  pushRatioTable(lines, sortedDesc.slice(0, 3));
  lines.push("");

  lines.push("### Top 3 lowest ratios");
  lines.push("");
  pushRatioTable(lines, sortedAsc.slice(0, 3));
  lines.push("");

  const anomalies = ratios.filter((r) => r.ratio > 2.0 || r.ratio < 0.8);
  if (anomalies.length > 0) {
    lines.push("## 4. ⚠️  Anomalies (ratio > 2.0 or < 0.8)");
    lines.push("");
    pushRatioTable(lines, anomalies, false);
    lines.push("");
  }

  lines.push("## 5. Discussion");
  lines.push("");
  lines.push(...generateDiscussion(catAverages, ratios, results));

  const errored = results.filter((r) => Object.keys(r.errors).length > 0);
  if (errored.length > 0) {
    lines.push("");
    lines.push("## Errors");
    lines.push("");
    for (const r of errored) {
      for (const [model, err] of Object.entries(r.errors)) {
        lines.push(`- ${r.category}/${r.sampleFile} on ${model}: \`${err}\``);
      }
    }
  }

  writeFileSync(SUMMARY_MD, lines.join("\n"), "utf8");
}

function generateDiscussion(
  catAverages: CategoryStats[],
  ratios: RatioRow[],
  results: Result[],
): string[] {
  const lines: string[] = [];

  const proseByLang = new Map<string, number[]>();
  for (const r of ratios) {
    if (!r.category.endsWith("_prose")) continue;
    const lang = r.category.replace("_prose", "");
    const bucket = proseByLang.get(lang);
    if (bucket) bucket.push(r.ratio);
    else proseByLang.set(lang, [r.ratio]);
  }

  lines.push("### Language dependence (prose only)");
  lines.push("");
  if (proseByLang.size > 0) {
    const langAvgs = Array.from(proseByLang.entries())
      .map(([lang, rs]) => ({ lang, avg: rs.reduce((a, b) => a + b, 0) / rs.length }))
      .sort((a, b) => a.avg - b.avg);
    lines.push("| language | avg ratio (4.7 / 4.6) |");
    lines.push("| --- | --- |");
    for (const { lang, avg } of langAvgs) {
      lines.push(`| ${lang} | ${fmt(avg)}x |`);
    }
    const min = langAvgs[0]!;
    const max = langAvgs[langAvgs.length - 1]!;
    lines.push("");
    lines.push(
      `Spread across languages: **${fmt(max.avg - min.avg)}** (\`${min.lang}\` ${fmt(min.avg)}x → \`${max.lang}\` ${fmt(max.avg)}x).`,
    );
  }
  lines.push("");

  lines.push("### Structural dependence");
  lines.push("");
  const structuredCats = new Set(["json_data", "json_schema", "markdown_table", "numbers_dense"]);
  const codeCats = new Set(["code_python", "code_typescript"]);
  const avgFor = (set: Set<string>): number | null => {
    const subset = ratios.filter((r) => set.has(r.category));
    if (subset.length === 0) return null;
    return subset.reduce((a, b) => a + b.ratio, 0) / subset.length;
  };
  const structuredAvg = avgFor(structuredCats);
  const codeAvg = avgFor(codeCats);
  if (structuredAvg !== null) {
    lines.push(
      `- Structured/dense categories (json_data, json_schema, markdown_table, numbers_dense) average **${fmt(structuredAvg)}x**.`,
    );
  }
  if (codeAvg !== null) {
    lines.push(`- Code categories (Python, TypeScript) average **${fmt(codeAvg)}x**.`);
  }
  const sorted = [...catAverages].sort((a, b) => b.avg - a.avg);
  const heaviest = sorted[0];
  const lightest = sorted[sorted.length - 1];
  if (heaviest && lightest) {
    lines.push(
      `- Heaviest growth: \`${heaviest.cat}\` (${fmt(heaviest.avg)}x). Lightest: \`${lightest.cat}\` (${fmt(lightest.avg)}x).`,
    );
    lines.push(
      `- Spread across all categories: ${fmt(heaviest.avg - lightest.avg)} — content shape matters more than size.`,
    );
  }
  lines.push("");

  const prod = results.find((r) => r.category === "production");
  if (prod && prod.tokens["opus-4-6"] && prod.tokens["opus-4-7"]) {
    const t46 = prod.tokens["opus-4-6"]!;
    const t47 = prod.tokens["opus-4-7"]!;
    const ratio = t47 / t46;
    const delta = t47 - t46;
    lines.push("### Production prompt impact");
    lines.push("");
    lines.push(
      `- Production sample: ${t46.toLocaleString()} → ${t47.toLocaleString()} input tokens (**${fmt(ratio)}x**, +${delta.toLocaleString()} tokens per call).`,
    );
    lines.push(
      `- At 1M calls/month and Opus pricing of $15 / 1M input tokens, this is roughly **+$${(delta * 15).toFixed(2)} / month** in additional input cost (input only — output unchanged).`,
    );
    lines.push("");
  }

  return lines;
}
