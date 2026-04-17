import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import type Anthropic from "@anthropic-ai/sdk";

export type Size = "small" | "medium" | "large";

export interface Sample {
  category: string;
  size: Size | "n/a";
  sampleFile: string;
  charCount: number;
  payload: {
    messages: Anthropic.MessageParam[];
    system?: string;
    tools?: unknown[];
  };
}

const ROOT = new URL("../samples", import.meta.url).pathname;
const SIZE_ORDER: Record<string, number> = { small: 0, medium: 1, large: 2 };
const KNOWN_SIZES = new Set<Size>(["small", "medium", "large"]);

export function loadSamples(): Sample[] {
  const samples: Sample[] = [];
  const categories = readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const category of categories) {
    if (category === "production") {
      const prod = loadProduction();
      if (prod) samples.push(prod);
      continue;
    }

    if (category === "images") {
      samples.push(...loadImages());
      continue;
    }

    const dir = join(ROOT, category);
    const files = readdirSync(dir)
      .filter((f) => f.endsWith(".txt"))
      .map((file) => ({ file, sizeName: file.slice(0, -".txt".length) }))
      .sort((a, b) => (SIZE_ORDER[a.sizeName] ?? 99) - (SIZE_ORDER[b.sizeName] ?? 99));

    for (const { file, sizeName } of files) {
      const size: Size | "n/a" = KNOWN_SIZES.has(sizeName as Size) ? (sizeName as Size) : "n/a";
      const text = readFileSync(join(dir, file), "utf8");
      samples.push({
        category,
        size,
        sampleFile: file,
        charCount: text.length,
        payload: { messages: [{ role: "user", content: text }] },
      });
    }
  }

  return samples;
}

function loadImages(): Sample[] {
  const dir = join(ROOT, "images");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".png"))
    .sort();
  const out: Sample[] = [];
  for (const file of files) {
    const buf = readFileSync(join(dir, file));
    const base64 = buf.toString("base64");
    out.push({
      category: "images",
      size: "n/a",
      sampleFile: file,
      charCount: 0,
      payload: {
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/png",
                  data: base64,
                },
              },
            ],
          },
        ],
      },
    });
  }
  return out;
}

function loadProduction(): Sample | null {
  const dir = join(ROOT, "production");
  const userPath = join(dir, "user.txt");
  if (!existsSync(userPath)) return null;
  const stat = statSync(userPath);
  if (!stat.isFile()) return null;

  const userText = readFileSync(userPath, "utf8");
  const sample: Sample = {
    category: "production",
    size: "n/a",
    sampleFile: "user.txt",
    charCount: userText.length,
    payload: { messages: [{ role: "user", content: userText }] },
  };

  const systemPath = join(dir, "system.txt");
  if (existsSync(systemPath)) {
    const systemText = readFileSync(systemPath, "utf8");
    sample.payload.system = systemText;
    sample.charCount += systemText.length;
  }

  const toolsPath = join(dir, "tools.json");
  if (existsSync(toolsPath)) {
    const raw = readFileSync(toolsPath, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    const tools = Array.isArray(parsed)
      ? (parsed as unknown[])
      : Array.isArray((parsed as { tools?: unknown[] }).tools)
        ? ((parsed as { tools: unknown[] }).tools)
        : null;
    if (!tools) {
      console.warn(
        "production/tools.json must be an array or { tools: [...] }; ignoring",
      );
    } else {
      sample.payload.tools = tools;
      sample.charCount += raw.length;
    }
  }

  return sample;
}
