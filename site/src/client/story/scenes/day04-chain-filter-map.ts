// Day 04, 「2. 串接：`filter` 之後接 `map`」: three arrays side by side. The
// open items slide out of `todos` into the filter result, then become titles
// in the map result. The beats point out what each step changes (the count,
// then the type) and that `todos` stays as it was. The code player
// day04-filter-map shows the same chain one callback call at a time.

import type { StoryScene } from "../types.ts";

// Centre of each array's column, and the rows its items sit on.
const COLUMN = [60, 232, 414] as const;
const ROW = [88, 156, 224] as const;
const CELL_W = 84;

const scene: StoryScene = {
  id: "day04-chain-filter-map",
  title: "filter 之後接 map",
  alt: '左邊是 todos（Todo[]）：#1 買牛奶未完成、#2 寫作業已完成、#3 運動未完成。filter 留下未完成的 #1 和 #3，放進中間的新陣列，型別還是 Todo[]；map 把每一筆換成標題，右邊的新陣列是 "買牛奶" 和 "運動"，型別是 string[]。todos 本身沒有變。',
  height: 320,
  floor: null,
  actors: [
    // Column 1: todos.
    {
      id: "todos-name",
      kind: "label",
      x: COLUMN[0],
      y: 20,
      size: 14,
      mono: true,
      text: { t: "todos" },
      opacity: 0,
    },
    {
      id: "todos-type",
      kind: "label",
      x: COLUMN[0],
      y: 40,
      size: 13,
      mono: true,
      text: { t: "Todo[]" },
      opacity: 0,
    },
    {
      id: "todo-1",
      kind: "cell",
      x: COLUMN[0],
      y: ROW[0],
      w: CELL_W,
      text: { v: "#1 買牛奶", i: "未完成" },
      opacity: 0,
    },
    {
      id: "todo-2",
      kind: "cell",
      x: COLUMN[0],
      y: ROW[1],
      w: CELL_W,
      text: { v: "#2 寫作業", i: "已完成" },
      opacity: 0,
    },
    {
      id: "todo-3",
      kind: "cell",
      x: COLUMN[0],
      y: ROW[2],
      w: CELL_W,
      text: { v: "#3 運動", i: "未完成" },
      opacity: 0,
    },
    // Step 1: filter.
    {
      id: "filter",
      kind: "arrow",
      x: 108,
      y: 122,
      dx: 76,
      dy: 0,
      text: { t: "filter" },
      opacity: 0,
    },
    {
      id: "filter-note",
      kind: "label",
      x: 146,
      y: 144,
      size: 13,
      text: { t: "留下未完成的" },
      opacity: 0,
    },
    // Column 2: the filter result. Its items start on top of their
    // originals in column 1 and slide over.
    {
      id: "kept-name",
      kind: "label",
      x: COLUMN[1],
      y: 20,
      size: 14,
      text: { t: "filter 的結果" },
      opacity: 0,
    },
    {
      id: "kept-type",
      kind: "label",
      x: COLUMN[1],
      y: 40,
      size: 13,
      mono: true,
      text: { t: "Todo[]" },
      opacity: 0,
    },
    {
      id: "kept-1",
      kind: "cell",
      x: COLUMN[0],
      y: ROW[0],
      w: CELL_W,
      text: { v: "#1 買牛奶", i: "未完成" },
      opacity: 0,
    },
    {
      id: "kept-3",
      kind: "cell",
      x: COLUMN[0],
      y: ROW[2],
      w: CELL_W,
      text: { v: "#3 運動", i: "未完成" },
      opacity: 0,
    },
    // Step 2: map.
    {
      id: "map",
      kind: "arrow",
      x: 284,
      y: 122,
      dx: 78,
      dy: 0,
      text: { t: "map" },
      opacity: 0,
    },
    {
      id: "map-note",
      kind: "label",
      x: 323,
      y: 144,
      size: 13,
      text: { t: "每一筆換成標題" },
      opacity: 0,
    },
    // Column 3: the map result, strings in another colour.
    {
      id: "titles-name",
      kind: "label",
      x: COLUMN[2],
      y: 20,
      size: 14,
      text: { t: "map 的結果" },
      opacity: 0,
    },
    {
      id: "titles-type",
      kind: "label",
      x: COLUMN[2],
      y: 40,
      size: 13,
      mono: true,
      text: { t: "string[]" },
      opacity: 0,
    },
    {
      id: "title-1",
      kind: "cell",
      x: COLUMN[1],
      y: ROW[0],
      w: CELL_W,
      tint: "gold",
      text: { v: '"買牛奶"' },
      opacity: 0,
    },
    {
      id: "title-3",
      kind: "cell",
      x: COLUMN[1],
      y: ROW[1],
      w: CELL_W,
      tint: "gold",
      text: { v: '"運動"' },
      opacity: 0,
    },
    {
      id: "unchanged",
      kind: "label",
      x: COLUMN[0],
      y: 292,
      size: 13,
      text: { t: { text: "沒有變", tone: "ok" } },
      opacity: 0,
    },
    {
      id: "chain",
      kind: "label",
      x: 240,
      y: 302,
      size: 13,
      mono: true,
      text: { t: "todos.filter(...).map(...)" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "`todos` 是 `Todo[]`：三筆待辦事項，只有「寫作業」已完成。",
      changes: [
        { actor: "todos-name", opacity: 1 },
        { actor: "todos-type", opacity: 1, at: "with" },
        { actor: "todo-1", opacity: 1 },
        { actor: "todo-2", opacity: 1, at: 380 },
        { actor: "todo-3", opacity: 1, at: 480 },
        {
          actor: "todo-2",
          text: { i: { text: "已完成", tone: "active" } },
          at: 1000,
        },
      ],
    },
    {
      caption: "`filter` 留下未完成的：#1 和 #3 放進一個新陣列。",
      changes: [
        { actor: "todo-2", text: { i: "已完成" } },
        { actor: "filter", opacity: 1, at: "with" },
        { actor: "filter-note", opacity: 1, at: "with" },
        { actor: "kept-name", opacity: 1, at: "with" },
        { actor: "kept-1", opacity: 1, dur: 200 },
        { actor: "kept-3", opacity: 1, dur: 200, at: "with" },
        { actor: "kept-1", x: COLUMN[1], arc: 20 },
        { actor: "kept-3", x: COLUMN[1], y: ROW[1], arc: 20, at: 600 },
      ],
    },
    {
      caption: "`filter` 改變筆數，不改變型別：結果還是 `Todo[]`。",
      changes: [
        {
          actor: "kept-type",
          opacity: 1,
          text: { t: { text: "Todo[]", tone: "ok" } },
        },
        { actor: "kept-type", pulse: true },
      ],
    },
    {
      caption: "`map` 把每一筆換成標題，放進另一個新陣列。",
      changes: [
        { actor: "kept-type", text: { t: "Todo[]" } },
        { actor: "map", opacity: 1, at: "with" },
        { actor: "map-note", opacity: 1, at: "with" },
        { actor: "titles-name", opacity: 1, at: "with" },
        { actor: "title-1", opacity: 1, dur: 200 },
        { actor: "title-3", opacity: 1, dur: 200, at: "with" },
        { actor: "title-1", x: COLUMN[2], arc: 20 },
        { actor: "title-3", x: COLUMN[2], arc: 20, at: 600 },
      ],
    },
    {
      caption: "`map` 改變型別，不改變筆數：還是 2 筆，型別變成 `string[]`。",
      changes: [
        {
          actor: "titles-type",
          opacity: 1,
          text: { t: { text: "string[]", tone: "ok" } },
        },
        { actor: "titles-type", pulse: true },
      ],
    },
    {
      caption: "每一步都產生新的陣列，`todos` 本身沒有變。",
      focus: ["todo-1", "todo-2", "todo-3", "unchanged"],
      changes: [
        { actor: "titles-type", text: { t: "string[]" } },
        { actor: "todo-1", tone: "ok", at: "with" },
        { actor: "todo-2", tone: "ok", at: "with" },
        { actor: "todo-3", tone: "ok", at: "with" },
        { actor: "todo-1", pulse: true },
        { actor: "todo-2", pulse: true, at: "with" },
        { actor: "todo-3", pulse: true, at: "with" },
        { actor: "unchanged", opacity: 1 },
      ],
    },
    {
      caption: "由左到右讀，就是資料經過的順序：`todos.filter(...).map(...)`。",
      focus: ["chain", "filter", "map"],
      changes: [
        { actor: "todo-1", tone: "none" },
        { actor: "todo-2", tone: "none", at: "with" },
        { actor: "todo-3", tone: "none", at: "with" },
        { actor: "chain", opacity: 1 },
        { actor: "filter", tone: "active" },
        { actor: "map", tone: "active", at: 900 },
      ],
    },
  ],
};

export default scene;
