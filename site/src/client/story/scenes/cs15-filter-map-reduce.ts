// CS 15, 「函數式：放進材料，產出成品」: `orders` flows through three
// machines. `filter` keeps the large drinks, `map` turns each into its
// price, `reduce` adds them up from 0. Every step makes a new array and
// `orders` itself never changes.

import type { StoryScene } from "../types.ts";

// The two cells of the array after `map`.
const PRICES = { y: 232, left: 362, right: 408 } as const;

const scene: StoryScene = {
  id: "cs15-filter-map-reduce",
  title: "filter、map、reduce 一路串下去",
  alt: "左上是 orders 卡片：紅茶 M 30、珍珠奶茶 L 55、綠茶 L 35。filter 箭頭指向右上的新陣列，只剩兩杯大杯；map 箭頭往下變成 55、35 兩格；reduce 箭頭往左，從 0 加成 90。最後 orders 卡片原封不動。",
  floor: null,
  actors: [
    {
      id: "orders",
      kind: "card",
      x: 95,
      y: 82,
      w: 150,
      rows: 3,
      text: {
        tag: "orders",
        r1: "紅茶 M 30",
        r2: "珍珠奶茶 L 55",
        r3: "綠茶 L 35",
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "same",
      kind: "label",
      x: 95,
      y: 158,
      size: 14,
      text: { t: { text: "orders 沒有變", tone: "ok" } },
      opacity: 0,
    },
    {
      id: "filter",
      kind: "arrow",
      x: 176,
      y: 82,
      dx: 128,
      dy: 0,
      text: { t: "filter：留下大杯" },
      opacity: 0,
    },
    {
      id: "large",
      kind: "card",
      x: 385,
      y: 82,
      w: 150,
      rows: 2,
      text: { tag: "新陣列", r1: "珍珠奶茶 L 55", r2: "綠茶 L 35" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "map",
      kind: "arrow",
      x: 385,
      y: 131,
      dx: 0,
      dy: 70,
      text: { t: "map：每杯換成價錢" },
      opacity: 0,
    },
    {
      id: "p55",
      kind: "cell",
      x: PRICES.left,
      y: PRICES.y,
      text: { v: "55" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "p35",
      kind: "cell",
      x: PRICES.right,
      y: PRICES.y,
      text: { v: "35" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "reduce",
      kind: "arrow",
      x: 333,
      y: PRICES.y,
      dx: -129,
      dy: 0,
      text: { t: "reduce：從 0 開始加" },
      opacity: 0,
    },
    {
      id: "sum",
      kind: "cell",
      x: 175,
      y: PRICES.y,
      text: { v: "0" },
      opacity: 0,
      scale: 0.9,
    },
  ],
  beats: [
    {
      caption: "原料是 `orders`：紅茶中杯，珍珠奶茶和綠茶是大杯。",
      changes: [{ actor: "orders", opacity: 1, scale: 1 }],
    },
    {
      caption: "`filter` 留下大杯：做出一個只有兩杯的新陣列。",
      changes: [
        { actor: "filter", opacity: 1, tone: "active" },
        { actor: "large", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`map` 把每杯換成價錢，又是一個新陣列：55、35。",
      changes: [
        { actor: "filter", tone: "none" },
        { actor: "map", opacity: 1, tone: "active", at: "with" },
        { actor: "p55", opacity: 1, scale: 1 },
        { actor: "p35", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "`reduce` 從 0 開始加：先加 55，再加 35，得到 90。",
      changes: [
        { actor: "map", tone: "none" },
        { actor: "reduce", opacity: 1, tone: "active", at: "with" },
        { actor: "sum", opacity: 1, scale: 1 },
        { actor: "sum", text: { v: "55" }, at: 1000 },
        { actor: "sum", text: { v: "90" }, tone: "ok", at: 1700 },
      ],
    },
    {
      caption: "每一步都產生新的陣列，`orders` 從頭到尾沒有變。",
      changes: [
        { actor: "reduce", tone: "none" },
        { actor: "orders", tone: "ok", pulse: true, at: "with" },
        { actor: "same", opacity: 1 },
      ],
    },
    {
      caption: "讀起來接近「要什麼」：留下大杯、取出價錢、加起來。",
      changes: [
        { actor: "filter", tone: "active", pulse: true },
        { actor: "map", tone: "active", pulse: true, at: 450 },
        { actor: "reduce", tone: "active", pulse: true, at: 900 },
      ],
    },
  ],
};

export default scene;
