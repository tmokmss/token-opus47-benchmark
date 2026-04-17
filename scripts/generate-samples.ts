/**
 * Generates dummy sample files for all categories.
 * Run once via: tsx scripts/generate-samples.ts
 *
 * Sample sizes (target character counts):
 *   small ~ 500, medium ~ 5,000, large ~ 30,000
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../samples", import.meta.url).pathname;

const TARGETS = {
  small: 500,
  medium: 5_000,
  large: 30_000,
} as const;

type Size = keyof typeof TARGETS;

function ensureDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
}

function writeSamples(category: string, build: (target: number) => string): void {
  const dir = join(ROOT, category);
  ensureDir(dir);
  for (const [size, target] of Object.entries(TARGETS) as [Size, number][]) {
    const content = build(target);
    writeFileSync(join(dir, `${size}.txt`), content, "utf8");
  }
}

function fillTo(target: number, seeds: string[]): string {
  const out: string[] = [];
  let length = 0;
  let i = 0;
  while (length < target) {
    const piece = seeds[i % seeds.length]!;
    out.push(piece);
    length += piece.length + 2;
    i++;
  }
  return out.join("\n\n");
}

// ─── ja_prose ────────────────────────────────────────────────────────────
const jaProseSeeds = [
  `春の朝、まだ薄暗い窓の外で雀の声がしきりに聞こえる。私は布団の中で身じろぎもせず、その声に耳を澄ませていた。母が階下で味噌汁の鍋をかき混ぜる音、父が新聞をめくる音、そういった生活の音が幾重にも重なり合って、家全体がゆっくりと目を覚ましていくのが分かる。やがて廊下を踏む軽い足音が近づいてきて、襖がそっと開かれた。`,
  `先日、京都の古い町家を訪ねる機会があった。格子戸を引いて中に入ると、土間の奥に台所が見え、その向こうには小さな坪庭があった。苔むした石灯籠と、季節の花を活けた竹筒、そして驚いたことに、井戸が今も使える状態で残されていた。家主の老婦人は、戦前からこの家で四代にわたって暮らしてきたのだという。`,
  `経営会議では、今期下半期の販売戦略について活発な議論が交わされた。営業本部長は、地方都市における若年層の購買行動の変化を踏まえ、従来のチャネル戦略を抜本的に見直す必要があると述べた。一方、マーケティング部からは、SNSを活用したインフルエンサー連携施策の効果検証データが提示され、ROIの観点から十分に投資価値があると結論付けられた。`,
  `雨は夜半過ぎから激しさを増し、屋根を打つ音が絶え間なく続いていた。私は灯りを落とした書斎で古い手紙の束をめくっていた。差出人はかつての恩師で、もう三十年以上も前のものだった。便箋の端には小さな染みがあり、それが涙の跡なのか、ただの水滴なのか、今となっては確かめようもなかった。`,
  `茶碗の縁を指でなぞりながら、彼女は窓の向こうの庭をぼんやりと眺めていた。紫陽花が雨に濡れて、藍色とも紫ともつかぬ深い色を湛えている。「明日には晴れるかしら」と彼女がつぶやいたが、それは誰に向けた言葉でもなく、ただ部屋の空気の中に溶けていくだけだった。`,
];

writeSamples("ja_prose", (t) => fillTo(t, jaProseSeeds));

// ─── en_prose ────────────────────────────────────────────────────────────
const enProseSeeds = [
  `The Industrial Revolution, which began in Britain during the latter half of the eighteenth century, fundamentally transformed the social, economic, and demographic structure of Western societies. Before its onset, the vast majority of the population lived in rural communities and worked in agriculture or cottage industries. The introduction of mechanized manufacturing, powered first by water and later by steam, concentrated production into factories and drew workers into rapidly growing urban centers.`,
  `Photosynthesis is the biochemical process by which green plants, algae, and certain bacteria convert light energy, typically from the sun, into chemical energy stored in glucose and other organic molecules. The reaction takes place primarily within chloroplasts, organelles that contain the pigment chlorophyll. Carbon dioxide drawn from the atmosphere combines with water absorbed through the roots, and oxygen is released as a byproduct.`,
  `In the field of macroeconomics, the relationship between unemployment and inflation has long been a subject of intense debate. The Phillips curve, formulated by economist A. W. Phillips in 1958, suggested an inverse relationship between the rate of wage inflation and unemployment. However, the experience of stagflation in the 1970s, characterized by simultaneous high inflation and high unemployment, led economists to revise the simple framework substantially.`,
  `The novel opens on a foggy November morning in a small coastal town. The protagonist, a recently widowed schoolteacher named Margaret Hollis, walks along the empty pier carrying a faded leather satchel. Inside the satchel are letters she has carried for thirty years without ever finding the courage to read. Today, on the anniversary of her late husband's birthday, she has resolved to confront whatever truths they may contain.`,
  `Quantum entanglement is a physical phenomenon that occurs when a group of particles is generated, interact, or share spatial proximity in a way such that the quantum state of each particle of the group cannot be described independently of the state of the others. Measurements of physical properties such as position, momentum, spin, and polarization performed on entangled particles can, in certain cases, be found to be perfectly correlated.`,
];

writeSamples("en_prose", (t) => fillTo(t, enProseSeeds));

// ─── ja_en_mixed ─────────────────────────────────────────────────────────
const mixedSeeds = [
  `今回は React の Suspense と use フックを組み合わせて、データフェッチの宣言的な書き方を試してみる。従来の useEffect + useState によるフェッチパターンには、loading / error / data の三状態を毎回ハンドリングする必要があるという課題があった。Suspense を使えば、コンポーネントは「データが揃った状態」だけを記述すれば良くなる。`,
  `TypeScript の satisfies 演算子は、リテラル型を保ちつつ型制約を後付けでチェックできるという、地味だが極めて有用な機能だ。例えば const config = { host: "localhost", port: 8080 } satisfies ServerConfig と書けば、config.port が number ではなく 8080 のリテラル型として推論される。`,
  `分散システムにおける冪等性 (idempotency) は、retry とリトライ後の整合性を担保するために避けて通れない設計要件である。HTTP メソッドのうち GET, PUT, DELETE は仕様上 idempotent とされているが、POST は本質的に non-idempotent であり、Idempotency-Key ヘッダのような追加の仕組みが必要になる。`,
  `Kubernetes の Pod は、しばしば「VM のようなもの」と説明されるが、これは正確ではない。Pod は複数のコンテナを共有ネットワーク・共有ストレージ空間にまとめる単位であり、sidecar pattern や ambassador pattern を実装する基本ユニットとなる。サイドカーとして Envoy proxy を注入する service mesh の構成は、その典型例である。`,
  `機械学習における embeddings の評価には MTEB (Massive Text Embedding Benchmark) がデファクトスタンダードとなりつつある。日本語タスクに関しては JMTEB が存在し、retrieval, classification, clustering の各タスクを通じて、E5 系や multilingual-e5 系モデルがどの程度日本語を扱えるかを定量的に比較できる。`,
];

writeSamples("ja_en_mixed", (t) => fillTo(t, mixedSeeds));

// ─── ja_ocr_like ─────────────────────────────────────────────────────────
function ocrInvoice(seed: number): string {
  const company = ["山田製作所", "佐藤工業", "高橋商事", "鈴木電機", "田中精密"][seed % 5]!;
  const dept = ["購買部", "資材課", "調達G", "生産管理部", "経理課"][seed % 5]!;
  const date = `2026年${(seed % 12) + 1}月${(seed % 28) + 1}日`;
  const items: string[] = [];
  for (let i = 0; i < 5 + (seed % 4); i++) {
    const code = `AB-${1000 + ((seed * 7 + i * 13) % 9000)}-${"XY"[(i + seed) % 2]}${(i + seed) % 10}`;
    const qty = ((seed + i) % 50) + 1;
    const unit = 100 * (((seed * 3 + i) % 99) + 1);
    items.push(`品番: ${code}  数量: ${qty}個  単価: ¥${unit.toLocaleString()}  金額: ¥${(qty * unit).toLocaleString()}`);
  }
  const total = items.reduce((acc, line) => {
    const m = line.match(/金額: ¥([\d,]+)/);
    return acc + (m ? Number(m[1]!.replace(/,/g, "")) : 0);
  }, 0);
  const tax = Math.floor(total * 0.1);
  return [
    `株式会社 ${company}  御中`,
    `${dept}  ご担当者様`,
    `納品書 No. ${seed.toString().padStart(6, "0")}`,
    `納品日: ${date}`,
    `お支払期限: ${date}より30日以内`,
    "",
    "─────────────────────────────",
    items.join("\n"),
    "─────────────────────────────",
    `小計      ¥${total.toLocaleString()}`,
    `消費税10% ¥${tax.toLocaleString()}`,
    `ご請求金額 ¥${(total + tax).toLocaleString()}`,
    "",
    `お振込先: みずほ銀行 渋谷支店 普通 1234567`,
    `お問合せ: 03-1234-${(5000 + seed).toString().padStart(4, "0")}`,
  ].join("\n");
}

writeSamples("ja_ocr_like", (t) => {
  const seeds: string[] = [];
  for (let i = 0; i < 200; i++) seeds.push(ocrInvoice(i));
  return fillTo(t, seeds);
});

// ─── code_python ─────────────────────────────────────────────────────────
const pythonSeeds = [
  `from __future__ import annotations
import asyncio
from dataclasses import dataclass, field
from typing import Iterable, Optional

@dataclass(frozen=True)
class Order:
    order_id: str
    customer_id: str
    items: tuple["LineItem", ...] = field(default_factory=tuple)

    @property
    def total(self) -> int:
        return sum(item.unit_price * item.quantity for item in self.items)

@dataclass(frozen=True)
class LineItem:
    sku: str
    quantity: int
    unit_price: int

async def fetch_orders(customer_id: str) -> list[Order]:
    """Retrieve all orders for the given customer concurrently."""
    async with aiohttp.ClientSession() as session:
        ids = await _list_order_ids(session, customer_id)
        coros = [_fetch_order(session, oid) for oid in ids]
        return list(await asyncio.gather(*coros))`,
  `def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not intervals:
        return []
    sorted_intervals = sorted(intervals, key=lambda x: x[0])
    merged: list[tuple[int, int]] = [sorted_intervals[0]]
    for start, end in sorted_intervals[1:]:
        last_start, last_end = merged[-1]
        if start <= last_end:
            merged[-1] = (last_start, max(last_end, end))
        else:
            merged.append((start, end))
    return merged


class CircuitBreaker:
    def __init__(self, failure_threshold: int = 5, reset_timeout: float = 30.0) -> None:
        self._failures = 0
        self._threshold = failure_threshold
        self._reset_timeout = reset_timeout
        self._opened_at: float | None = None

    def record_success(self) -> None:
        self._failures = 0
        self._opened_at = None

    def record_failure(self) -> None:
        self._failures += 1
        if self._failures >= self._threshold:
            self._opened_at = time.monotonic()`,
  `import logging
from contextlib import contextmanager

logger = logging.getLogger(__name__)


@contextmanager
def transactional(session):
    """Run a block inside a SQLAlchemy transaction with rollback on error."""
    try:
        yield session
        session.commit()
    except Exception:
        logger.exception("transaction rolled back")
        session.rollback()
        raise
    finally:
        session.close()


def chunk(iterable, size):
    bucket: list = []
    for item in iterable:
        bucket.append(item)
        if len(bucket) == size:
            yield bucket
            bucket = []
    if bucket:
        yield bucket`,
];

writeSamples("code_python", (t) => fillTo(t, pythonSeeds));

// ─── code_typescript ─────────────────────────────────────────────────────
const tsSeeds = [
  `import { z } from "zod";

const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  displayName: z.string().min(1).max(80),
  createdAt: z.coerce.date(),
  preferences: z
    .object({
      locale: z.enum(["en-US", "ja-JP", "fr-FR"]).default("en-US"),
      theme: z.enum(["light", "dark", "system"]).default("system"),
    })
    .default({}),
});

export type User = z.infer<typeof UserSchema>;

export async function loadUser(id: string, fetcher: typeof fetch = fetch): Promise<User> {
  const res = await fetcher(\`/api/users/\${encodeURIComponent(id)}\`);
  if (!res.ok) throw new Error(\`failed to load user \${id}: \${res.status}\`);
  const json = await res.json();
  return UserSchema.parse(json);
}`,
  `export class LRUCache<K, V> {
  private readonly map = new Map<K, V>();
  constructor(private readonly capacity: number) {
    if (capacity <= 0) throw new RangeError("capacity must be positive");
  }

  get(key: K): V | undefined {
    const value = this.map.get(key);
    if (value === undefined) return undefined;
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, value);
  }

  get size(): number {
    return this.map.size;
  }
}`,
  `import { describe, expect, it } from "vitest";
import { mergeIntervals } from "./intervals";

describe("mergeIntervals", () => {
  it("returns empty for empty input", () => {
    expect(mergeIntervals([])).toEqual([]);
  });

  it("merges overlapping intervals", () => {
    expect(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]])).toEqual([
      [1, 6],
      [8, 10],
      [15, 18],
    ]);
  });

  it("merges adjacent intervals", () => {
    expect(mergeIntervals([[1, 4], [4, 5]])).toEqual([[1, 5]]);
  });

  it("handles single interval", () => {
    expect(mergeIntervals([[1, 4]])).toEqual([[1, 4]]);
  });
});`,
];

writeSamples("code_typescript", (t) => fillTo(t, tsSeeds));

// ─── json_data ───────────────────────────────────────────────────────────
function productRecord(seed: number): object {
  return {
    商品ID: `SKU-${(100000 + seed).toString()}`,
    商品名: `${["プレミアム", "スタンダード", "エコノミー", "限定", "新型"][seed % 5]}${["ノートパソコン", "タブレット", "ヘッドホン", "スマートウォッチ", "カメラ"][seed % 5]} ${["X", "Pro", "Lite", "Max", "Air"][seed % 5]}`,
    カテゴリ: ["家電・PC", "オーディオ", "アクセサリ", "周辺機器", "ソフトウェア"][seed % 5]!,
    価格: {
      税抜: 9800 + (seed * 137) % 90000,
      税込: Math.floor((9800 + (seed * 137) % 90000) * 1.1),
      通貨: "JPY",
    },
    在庫: {
      倉庫東京: (seed * 7) % 200,
      倉庫大阪: (seed * 11) % 150,
      倉庫福岡: (seed * 13) % 80,
    },
    仕様: {
      重量g: 200 + (seed * 17) % 1800,
      サイズmm: { 幅: 150 + (seed % 100), 奥行: 100 + (seed % 80), 高さ: 20 + (seed % 30) },
      色: ["ブラック", "シルバー", "ホワイト", "ネイビー", "ローズゴールド"][seed % 5]!,
      保証年数: (seed % 3) + 1,
    },
    レビュー: {
      件数: (seed * 19) % 500,
      平均評価: 3.5 + ((seed * 23) % 15) / 10,
    },
    タグ: ["新着", "セール対象", "送料無料", "ポイント10倍", "予約受付中"].slice(0, (seed % 5) + 1),
    更新日時: `2026-${((seed % 12) + 1).toString().padStart(2, "0")}-${((seed % 28) + 1).toString().padStart(2, "0")}T${((seed % 24)).toString().padStart(2, "0")}:${((seed % 60)).toString().padStart(2, "0")}:00+09:00`,
  };
}

writeSamples("json_data", (t) => {
  const records: object[] = [];
  let length = 0;
  let i = 0;
  while (length < t) {
    const r = productRecord(i);
    records.push(r);
    length += JSON.stringify(r).length;
    i++;
  }
  return JSON.stringify({ products: records, generated_at: "2026-04-17T12:00:00+09:00", count: records.length }, null, 2);
});

// ─── json_schema ─────────────────────────────────────────────────────────
function toolDef(seed: number): object {
  const verbs = ["search", "create", "update", "delete", "list", "get", "send", "fetch", "validate", "transform"];
  const nouns = ["user", "order", "invoice", "ticket", "message", "thread", "channel", "deployment", "release", "incident"];
  const verb = verbs[seed % verbs.length]!;
  const noun = nouns[(seed * 3) % nouns.length]!;
  return {
    name: `${verb}_${noun}`,
    description: `${verb.charAt(0).toUpperCase()}${verb.slice(1)} ${noun} records in the system. Use this tool when the user asks to ${verb} a ${noun} or any related entity. Returns the ${verb}d ${noun} object including its identifier and current state.`,
    input_schema: {
      type: "object",
      properties: {
        [`${noun}_id`]: {
          type: "string",
          description: `Unique identifier of the ${noun}. Required when ${verb}-ing an existing ${noun}.`,
        },
        query: {
          type: "string",
          description: `Free-text query for fuzzy search. Used when ${verb} is search.`,
        },
        filters: {
          type: "object",
          properties: {
            status: { type: "string", enum: ["active", "archived", "pending", "deleted"] },
            created_after: { type: "string", format: "date-time" },
            created_before: { type: "string", format: "date-time" },
            tags: { type: "array", items: { type: "string" }, maxItems: 20 },
          },
        },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 25 },
        cursor: { type: "string", description: "Pagination cursor returned by the previous call." },
      },
      required: [`${noun}_id`],
    },
  };
}

writeSamples("json_schema", (t) => {
  const tools: object[] = [];
  let length = 0;
  let i = 0;
  while (length < t) {
    const td = toolDef(i);
    tools.push(td);
    length += JSON.stringify(td).length;
    i++;
  }
  return JSON.stringify({ tools }, null, 2);
});

// ─── markdown_table ──────────────────────────────────────────────────────
function mdTable(rows: number, seed: number): string {
  const header = "| 品番 | 品名 | カテゴリ | 数量 | 単価 (円) | 金額 (円) | 入荷日 | 倉庫 |";
  const sep = "|------|------|----------|------|-----------|-----------|--------|------|";
  const lines = [header, sep];
  for (let i = 0; i < rows; i++) {
    const code = `P-${(seed * 1000 + i).toString().padStart(6, "0")}`;
    const name = `${["精密ベアリング", "高精度ギア", "産業用モータ", "光学センサ", "圧力バルブ"][i % 5]}${(i % 9) + 1}型`;
    const cat = ["機械部品", "電子部品", "計測機器", "油圧機器", "光学機器"][i % 5]!;
    const qty = ((seed + i * 7) % 100) + 1;
    const unit = 1000 + ((seed * 3 + i * 11) % 50000);
    const total = qty * unit;
    const date = `2026-${(((i % 12) + 1)).toString().padStart(2, "0")}-${(((i % 28) + 1)).toString().padStart(2, "0")}`;
    const wh = ["東京A", "東京B", "大阪", "福岡", "名古屋"][i % 5]!;
    lines.push(`| ${code} | ${name} | ${cat} | ${qty} | ${unit.toLocaleString()} | ${total.toLocaleString()} | ${date} | ${wh} |`);
  }
  return lines.join("\n");
}

writeSamples("markdown_table", (t) => {
  let rows = 5;
  let table = mdTable(rows, 42);
  while (table.length < t) {
    rows = Math.max(rows + 5, Math.floor(rows * 1.5));
    table = mdTable(rows, 42);
  }
  return table;
});

// ─── numbers_dense ───────────────────────────────────────────────────────
function denseLine(i: number): string {
  const code = `${["AB", "XY", "QR", "MN", "PT"][i % 5]!}-${(1000 + (i * 7) % 9000)}-${(i * 13) % 100}`;
  const qty = (i * 3) % 500 + 1;
  const price = 100 + (i * 17) % 99900;
  const date = `2026/${((i % 12) + 1).toString().padStart(2, "0")}/${((i % 28) + 1).toString().padStart(2, "0")}`;
  const phone = `0${(3 + (i % 7))}-${(1000 + (i * 11) % 9000)}-${(1000 + (i * 19) % 9000)}`;
  const lot = `LOT${(i * 23 % 1000000).toString().padStart(6, "0")}`;
  return `${code} ${qty} ${price.toLocaleString()} ${date} ${phone} ${lot}`;
}

writeSamples("numbers_dense", (t) => {
  const lines: string[] = [];
  let length = 0;
  let i = 0;
  while (length < t) {
    const line = denseLine(i);
    lines.push(line);
    length += line.length + 1;
    i++;
  }
  return lines.join("\n");
});

// ─── production (placeholder) ────────────────────────────────────────────
ensureDir(join(ROOT, "production"));
writeFileSync(
  join(ROOT, "production", ".gitkeep"),
  "# Place real prompts here as system.txt, user.txt, tools.json (see README).\n",
  "utf8",
);

console.log("Sample generation complete.");
