// CS 10, 「為什麼平均是 O(1)」: what happens on every insert. The new key goes
// in, then the load factor is checked: 7 ÷ 10 = 0.7 is still under the
// limit (Java's HashMap uses 0.75), so that insert is done in O(1). The next
// key makes it 0.8, so the table moves to twice as many buckets and every
// key's bucket is worked out again: "cat" (sum 312) moves from 2 to 12,
// "milk" (sum 429) stays in 9. Unnamed keys are drawn as dots; since
// sum % 20 is either sum % 10 or that plus 10, each one either stays or
// drops into the bucket right below.

import type { StoryScene } from "../types.ts";

// Bucket `index` (0–19): ten to a row, the second row right under the first.
const bucketX = (index: number): number => 42 + (index % 10) * 44;
const bucketY = (index: number): number => (index < 10 ? 140 : 222);
const DROP_Y = 50;

// Keys already in the table, by bucket.
const KEYS = [
  { id: "k0", bucket: 0, v: "•" },
  { id: "cat", bucket: 2, v: "cat" },
  { id: "k3", bucket: 3, v: "•" },
  { id: "k5", bucket: 5, v: "•" },
  { id: "k7", bucket: 7, v: "•" },
  { id: "milk", bucket: 9, v: "milk" },
] as const;

const scene: StoryScene = {
  id: "cs10-resize",
  title: "太擠了，就換大一倍的櫃子",
  alt: "10 格的櫃子裡已經有 6 個 key。放入一個新的 key 後，負載因子 7 ÷ 10 = 0.7，還沒超過上限 0.75，完成。再放入一個，8 ÷ 10 = 0.8，超過了：換一個 20 格的櫃子，每個 key 重新算格子，cat 從第 2 格搬到第 12 格，milk 還是第 9 格。放好之後負載因子是 8 ÷ 20 = 0.4。",
  floor: null,
  actors: [
    ...Array.from({ length: 20 }, (_, index) => ({
      id: `b${index}`,
      kind: "cell" as const,
      x: bucketX(index),
      y: bucketY(index),
      w: 42,
      tint: "muted" as const,
      text: { i: String(index) },
      opacity: index < 10 ? 1 : 0,
    })),
    ...KEYS.map((key) => ({
      id: key.id,
      kind: "cell" as const,
      x: bucketX(key.bucket),
      y: bucketY(key.bucket),
      w: 42,
      tint: "gold" as const,
      text: { v: key.v },
    })),
    // The two keys put in during the story, dropped from above.
    {
      id: "new1",
      kind: "cell",
      x: bucketX(6),
      y: DROP_Y,
      w: 42,
      tint: "gold",
      tone: "active",
      text: { v: "•" },
      opacity: 0,
    },
    {
      id: "new2",
      kind: "cell",
      x: bucketX(4),
      y: DROP_Y,
      w: 42,
      tint: "gold",
      tone: "active",
      text: { v: "•" },
      opacity: 0,
    },
    {
      id: "load",
      kind: "label",
      x: 16,
      y: 30,
      size: 14,
      anchor: "start",
      text: { t: "" },
    },
    {
      id: "limit",
      kind: "label",
      x: 16,
      y: 54,
      size: 13,
      anchor: "start",
      text: { t: "上限 0.75（例如 Java）" },
      opacity: 0,
    },
    {
      id: "status",
      kind: "pill",
      x: 76,
      y: 84,
      w: 120,
      tint: "muted",
      text: { t: "" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "放入一個新的 key：先放進去。",
      changes: [
        { actor: "new1", opacity: 1 },
        { actor: "new1", y: bucketY(6) },
      ],
    },
    {
      caption: "負載因子 7 ÷ 10 = 0.7，還沒超過上限：完成，O(1)。",
      changes: [
        { actor: "new1", tone: "none" },
        { actor: "load", text: { t: "負載因子 7 ÷ 10 = 0.7" }, at: "with" },
        { actor: "limit", opacity: 1 },
        { actor: "status", opacity: 1, at: "with" },
        {
          actor: "status",
          text: { t: { text: "還沒：完成 O(1)", tone: "ok" } },
        },
      ],
    },
    {
      caption: "再放入一個：8 ÷ 10 = 0.8，超過上限了。",
      changes: [
        { actor: "status", text: { t: "" } },
        { actor: "new2", opacity: 1, at: "with" },
        { actor: "new2", y: bucketY(4) },
        {
          actor: "load",
          text: { t: { text: "負載因子 8 ÷ 10 = 0.8", tone: "error" } },
        },
        {
          actor: "status",
          text: { t: { text: "超過了", tone: "error" } },
          at: "with",
        },
      ],
    },
    {
      caption: "換一個大一倍的櫃子：10 格變成 20 格。",
      focus: ["b10", "b15"],
      changes: [
        { actor: "new2", tone: "none" },
        { actor: "status", text: { t: "換大一倍的櫃子" }, at: "with" },
        ...Array.from({ length: 10 }, (_, index) => ({
          actor: `b${index + 10}`,
          opacity: 1,
          at: 200 + index * 60,
        })),
      ],
    },
    {
      caption: "格數變了，餘數跟著變：`cat` 從第 2 格搬到第 12 格。",
      changes: [
        { actor: "status", text: { t: "重新算格子 O(n)" } },
        { actor: "cat", tone: "active", at: "with" },
        { actor: "cat", y: bucketY(12) },
      ],
    },
    {
      caption:
        "`milk` 剛好還是第 9 格。每個 key 都重新算一次：O(n)，很少發生。",
      focus: ["milk", "new1"],
      changes: [
        { actor: "cat", tone: "none" },
        { actor: "milk", pulse: true, at: "with" },
        { actor: "k3", y: bucketY(13), at: 500 },
        { actor: "new1", y: bucketY(16), at: "with" },
      ],
    },
    {
      caption: "放好，完成。偶爾搬家，平均分攤下來還是 O(1)。",
      changes: [
        {
          actor: "load",
          text: { t: { text: "負載因子 8 ÷ 20 = 0.4", tone: "ok" } },
        },
        {
          actor: "status",
          text: { t: { text: "完成", tone: "ok" } },
          at: "with",
        },
      ],
    },
  ],
};

export default scene;
