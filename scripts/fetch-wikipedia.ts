/**
 * Fetches Wikipedia plain-text extracts for multiple languages
 * and writes them as samples/{lang}_prose/{small,medium,large}.txt.
 *
 * Run: tsx scripts/fetch-wikipedia.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../samples", import.meta.url).pathname;

const TARGETS = { small: 500, medium: 5_000, large: 30_000 } as const;

// One topic per language family — chosen to be long, prose-heavy articles.
// Multiple titles are concatenated to comfortably exceed 30k characters.
const LANGS: Record<string, string[]> = {
  ko: ["역사", "대한민국", "인공지능", "컴퓨터", "제2차_세계_대전", "조선", "서울특별시", "경제"],
  zh: ["历史", "中国", "人工智能", "计算机", "第二次世界大战", "北京市", "上海市", "明朝", "清朝", "经济"],
  fr: ["Histoire", "France", "Intelligence_artificielle", "Ordinateur", "Seconde_Guerre_mondiale"],
  ru: ["История", "Россия", "Искусственный_интеллект", "Компьютер", "Вторая_мировая_война"],
  de: ["Geschichte", "Deutschland", "Künstliche_Intelligenz", "Computer", "Zweiter_Weltkrieg", "Berlin", "Wirtschaft", "Nationalsozialismus", "Zweites_Deutsches_Kaiserreich"],
  hi: ["इतिहास", "भारत", "कृत्रिम_बुद्धिमत्ता", "कंप्यूटर", "द्वितीय_विश्वयुद्ध", "दिल्ली", "मुम्बई", "हिन्दी", "मुग़ल_साम्राज्य", "अर्थशास्त्र"],
};

interface WikiResponse {
  query?: {
    pages?: Record<string, { extract?: string; title?: string }>;
  };
}

async function fetchOneExtract(lang: string, title: string): Promise<string> {
  // Single-title requests return the full article body in plaintext;
  // multi-title requests are limited to intro by default.
  const params = new URLSearchParams({
    action: "query",
    prop: "extracts",
    explaintext: "1",
    exsectionformat: "plain",
    titles: title,
    format: "json",
    redirects: "1",
    formatversion: "2",
  });
  const url = `https://${lang}.wikipedia.org/w/api.php?${params}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "token-opus47-benchmark/1.0 (research)" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${lang}/${title}`);
  const json = (await res.json()) as { query?: { pages?: Array<{ extract?: string }> } };
  return json.query?.pages?.[0]?.extract?.trim() ?? "";
}

async function fetchExtracts(lang: string, titles: string[]): Promise<string[]> {
  const settled = await Promise.all(
    titles.map((title) =>
      fetchOneExtract(lang, title).catch((err) => {
        console.warn(`  ⚠️  ${lang}/${title}: ${err instanceof Error ? err.message : err}`);
        return "";
      }),
    ),
  );
  return settled.filter((t) => t.length > 0);
}

function cleanup(text: string): string {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function truncateAtBoundary(text: string, target: number): string {
  if (text.length <= target) return text;
  // Prefer cutting at a paragraph break, then sentence, then character.
  const slice = text.slice(0, target + 200);
  const para = slice.lastIndexOf("\n\n");
  if (para > target * 0.85) return slice.slice(0, para).trim();
  const sent = Math.max(
    slice.lastIndexOf("。"),
    slice.lastIndexOf("."),
    slice.lastIndexOf("。"),
    slice.lastIndexOf("।"), // Hindi danda
  );
  if (sent > target * 0.9) return slice.slice(0, sent + 1).trim();
  return text.slice(0, target);
}

async function main(): Promise<void> {
  for (const [lang, titles] of Object.entries(LANGS)) {
    process.stdout.write(`Fetching ${lang}: ${titles.length} articles… `);
    let combined: string;
    try {
      const extracts = await fetchExtracts(lang, titles);
      combined = cleanup(extracts.join("\n\n"));
    } catch (err) {
      console.error(`failed: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }
    console.log(`got ${combined.length.toLocaleString()} chars`);

    if (combined.length < TARGETS.large) {
      console.warn(
        `  ⚠️  ${lang}: combined extract (${combined.length}) < target large (${TARGETS.large}); large.txt will be shorter`,
      );
    }

    const dir = join(ROOT, `${lang}_prose`);
    mkdirSync(dir, { recursive: true });
    for (const [size, target] of Object.entries(TARGETS) as [keyof typeof TARGETS, number][]) {
      const out = truncateAtBoundary(combined, target);
      writeFileSync(join(dir, `${size}.txt`), out, "utf8");
    }
  }
  console.log("Done.");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
