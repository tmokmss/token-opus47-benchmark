import { existsSync } from "node:fs";
import pLimit from "p-limit";
import { countTokens, MODELS, type ModelKey } from "./anthropic.ts";
import { loadSamples, type Sample } from "./samples.ts";
import {
  ensureResultsDir,
  writeRawCsv,
  writeSummaryMd,
  type Result,
} from "./report.ts";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY is not set. Add it to .env or export it.");
  process.exit(1);
}

const CONCURRENCY = 10;

async function measureSample(sample: Sample): Promise<Result> {
  const tokens: Result["tokens"] = {};
  const errors: Result["errors"] = {};

  const modelKeys = Object.keys(MODELS) as ModelKey[];
  await Promise.all(
    modelKeys.map(async (modelKey) => {
      try {
        tokens[modelKey] = await countTokens(modelKey, sample.payload);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors[modelKey] = msg;
        console.warn(`  ⚠️  ${sample.category}/${sample.sampleFile} [${modelKey}] failed: ${msg}`);
      }
    }),
  );

  return {
    category: sample.category,
    size: sample.size,
    sampleFile: sample.sampleFile,
    charCount: sample.charCount,
    tokens,
    errors,
  };
}

async function main(): Promise<void> {
  const startedAt = new Date().toISOString();
  console.log(`[${startedAt}] Loading samples…`);
  const samples = loadSamples();
  console.log(`Loaded ${samples.length} samples across categories: ${
    Array.from(new Set(samples.map((s) => s.category))).join(", ")
  }`);
  console.log(`Concurrency: ${CONCURRENCY}`);
  console.log("");

  ensureResultsDir();

  const limit = pLimit(CONCURRENCY);
  let done = 0;
  const results = await Promise.all(
    samples.map((sample) =>
      limit(async () => {
        const result = await measureSample(sample);
        done++;
        const t46 = result.tokens["opus-4-6"];
        const t47 = result.tokens["opus-4-7"];
        const ratio =
          typeof t46 === "number" && typeof t47 === "number" && t46 > 0
            ? (t47 / t46).toFixed(3)
            : "—";
        console.log(
          `[${done}/${samples.length}] ${sample.category}/${sample.sampleFile}  4.6=${t46 ?? "?"}  4.7=${t47 ?? "?"}  ratio=${ratio}x`,
        );
        return result;
      }),
    ),
  );

  const finishedAt = new Date().toISOString();
  console.log("");
  console.log(`[${finishedAt}] Writing reports…`);
  writeRawCsv(results);
  writeSummaryMd(results, { startedAt, finishedAt });
  console.log("Wrote results/raw.csv and results/summary.md");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
