// Day 13, 「你已經用過的 API」: one idea, four places the course has met it.
// The definition comes first, then one example per beat, in the diagram's
// order: a class's public method, an interface, Bun's built-in API, and
// today's Web API.

import type { ActorSpec, StoryScene } from "../types.ts";

const ROOT = { x: 74, y: 150 } as const;
const CARD_X = 350;
const CARD_W = 232;
const ROWS = [40, 113, 186, 259] as const;

const EXAMPLES = [
  ["類別的公開方法", "Day 08：todo.complete()"],
  ["介面", "Day 09：TodoRepository"],
  ["Bun 內建的 API", "Day 11：Bun.file().text()"],
  ["Web API", "今天：透過網路的 HTTP request"],
] as const;

const scene: StoryScene = {
  id: "day13-apis-you-used",
  title: "你已經用過的 API",
  alt: "左邊是 API：使用一段程式的約定。右邊依序出現四張卡片：Day 08 類別的公開方法 todo.complete()、Day 09 的介面 TodoRepository、Day 11 Bun 內建的 API Bun.file().text()，以及今天透過網路的 HTTP request，也就是 Web API。",
  floor: null,
  actors: [
    {
      id: "root",
      kind: "node",
      x: ROOT.x,
      y: ROOT.y,
      r: 32,
      text: { t: "API" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "root-def",
      kind: "label",
      x: ROOT.x,
      y: ROOT.y + 54,
      size: 13,
      text: { t: "使用一段程式的約定" },
      opacity: 0,
    },
    ...ROWS.map((y, index): ActorSpec => ({
      id: `to-${index + 1}`,
      kind: "arrow",
      x: ROOT.x + 38,
      y: ROOT.y,
      dx: CARD_X - CARD_W / 2 - 6 - (ROOT.x + 38),
      dy: y - ROOT.y,
      opacity: 0,
    })),
    ...EXAMPLES.map(([tag, r1], index): ActorSpec => ({
      id: `card-${index + 1}`,
      kind: "card",
      x: CARD_X,
      y: ROWS[index] ?? 0,
      w: CARD_W,
      rows: 1,
      text: { tag, r1 },
      opacity: 0,
      scale: 0.94,
    })),
  ],
  beats: [
    {
      caption: "API 是使用一段程式的約定：給什麼、回什麼、出錯時會怎樣。",
      changes: [
        { actor: "root", opacity: 1, scale: 1 },
        { actor: "root-def", opacity: 1 },
      ],
    },
    {
      caption: "Day 08 類別的公開方法，像 `todo.complete()`，就是約定。",
      focus: ["card-1"],
      changes: [
        { actor: "to-1", opacity: 1 },
        { actor: "card-1", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "Day 09 的介面 `TodoRepository`：`TodoService` 只認得它。",
      focus: ["card-2"],
      changes: [
        { actor: "to-2", opacity: 1 },
        { actor: "card-2", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "Day 11 讀檔的 `Bun.file().text()`，是 Bun 內建的 API。",
      focus: ["card-3"],
      changes: [
        { actor: "to-3", opacity: 1 },
        { actor: "card-3", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "今天的 Web API 是同一個觀念，只是呼叫要透過網路傳過去。",
      focus: ["card-4"],
      changes: [
        { actor: "to-4", opacity: 1, tone: "active" },
        { actor: "card-4", opacity: 1, scale: 1, tone: "active" },
      ],
    },
  ],
};

export default scene;
