// CS 07, 「同一個答案，不同的做法」: the fast running sum of [1, 2, 3, 4].
// Each box of the answer reuses the total of the box before it and adds
// one number, so 4 boxes take 4 steps (the slow way, adding from the start
// every time, takes 10).

import type { ActorSpec, StoryScene } from "../types.ts";

const NUMBERS = [1, 2, 3, 4] as const;
const SUMS = [1, 3, 6, 10] as const;
// Centre x of each column, and the heights of the rows. The formulas under
// the columns are set at 13 units so they do not run together, while the
// four columns still fit one phone close-up.
const COL = [102, 194, 286, 378] as const;
const INPUT_Y = 72;
const FORMULA_Y = 148;
const SUM_Y = 196;

const inputs: ActorSpec[] = NUMBERS.map((value, index) => ({
  id: `in${index + 1}`,
  kind: "cell",
  x: COL[index] ?? 0,
  y: INPUT_Y,
  tint: "gold",
  text: { v: String(value) },
  opacity: 0,
}));

const sums: ActorSpec[] = SUMS.map((value, index) => ({
  id: `sum${index + 1}`,
  kind: "cell",
  x: COL[index] ?? 0,
  y: SUM_Y,
  tint: "pine",
  text: { v: String(value), i: `第 ${index + 1} 格` },
  opacity: 0,
  scale: 0.8,
}));

const formulas: ActorSpec[] = SUMS.map((value, index) => ({
  id: `f${index + 1}`,
  kind: "label",
  x: COL[index] ?? 0,
  y: FORMULA_Y,
  size: 13,
  mono: true,
  text: { t: `${SUMS[index - 1] ?? 0} + ${NUMBERS[index]} = ${value}` },
  opacity: 0,
}));

// The arrows from one box of the answer to the next: 「沿用」 its total.
const reuses: ActorSpec[] = SUMS.slice(0, 3).map((value, index) => ({
  id: `use${index + 1}`,
  kind: "arrow",
  x: (COL[index] ?? 0) + 27,
  y: SUM_Y,
  // From just right of this box to just left of the next one.
  dx: (COL[index + 1] ?? 0) - (COL[index] ?? 0) - 54,
  dy: 0,
  text: { t: `沿用 ${value}` },
  opacity: 0,
}));

const scene: StoryScene = {
  id: "cs07-running-sum",
  title: "累加：沿用上一格的總和",
  alt: "上面一排是數字 1、2、3、4，下面一排是累加的答案。第 1 格是 0 + 1 = 1；第 2 格沿用 1，1 + 2 = 3；第 3 格沿用 3，3 + 3 = 6；第 4 格沿用 6，6 + 4 = 10。每一格只加一次，4 格就是 4 步。",
  floor: null,
  actors: [
    {
      id: "row-in",
      kind: "label",
      x: 40,
      y: INPUT_Y,
      size: 14,
      text: { t: "數字" },
      opacity: 0,
    },
    {
      id: "row-sum",
      kind: "label",
      x: 40,
      y: SUM_Y,
      size: 14,
      text: { t: "累加" },
      opacity: 0,
    },
    ...inputs,
    ...formulas,
    ...reuses,
    ...sums,
    {
      id: "steps",
      kind: "label",
      x: 240,
      y: 262,
      size: 14,
      text: { t: "每格只加一次：4 格，4 步" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "累加：把 `[1, 2, 3, 4]` 變成每一格「從第一格加到這一格」的總和。",
      focus: ["in1", "in2", "in3", "in4"],
      changes: [
        { actor: "row-in", opacity: 1 },
        { actor: "in1", opacity: 1, at: 200 },
        { actor: "in2", opacity: 1, at: 320 },
        { actor: "in3", opacity: 1, at: 440 },
        { actor: "in4", opacity: 1, at: 560 },
        { actor: "row-sum", opacity: 1, at: 900 },
      ],
    },
    {
      caption: "第 1 格前面沒有總和，從 0 開始：`0 + 1 = 1`。",
      changes: [
        { actor: "in1", tone: "active" },
        { actor: "f1", opacity: 1, at: "with" },
        { actor: "sum1", opacity: 1, scale: 1, tone: "ok" },
      ],
    },
    {
      caption: "第 2 格沿用上一格的 1，只要再加 2：`1 + 2 = 3`。",
      changes: [
        { actor: "in1", tone: "none" },
        { actor: "sum1", tone: "active", at: "with" },
        { actor: "use1", opacity: 1, tone: "active" },
        { actor: "in2", tone: "active", at: "with" },
        { actor: "f2", opacity: 1 },
        { actor: "sum2", opacity: 1, scale: 1, tone: "ok" },
        { actor: "sum1", tone: "none", at: "with" },
        { actor: "use1", tone: "none", at: "with" },
      ],
    },
    {
      caption: "第 3 格沿用 3，再加 3：`3 + 3 = 6`。",
      changes: [
        { actor: "in2", tone: "none" },
        { actor: "sum2", tone: "active", at: "with" },
        { actor: "use2", opacity: 1, tone: "active" },
        { actor: "in3", tone: "active", at: "with" },
        { actor: "f3", opacity: 1 },
        { actor: "sum3", opacity: 1, scale: 1, tone: "ok" },
        { actor: "sum2", tone: "none", at: "with" },
        { actor: "use2", tone: "none", at: "with" },
      ],
    },
    {
      caption: "第 4 格沿用 6，再加 4：`6 + 4 = 10`。",
      changes: [
        { actor: "in3", tone: "none" },
        { actor: "sum3", tone: "active", at: "with" },
        { actor: "use3", opacity: 1, tone: "active" },
        { actor: "in4", tone: "active", at: "with" },
        { actor: "f4", opacity: 1 },
        { actor: "sum4", opacity: 1, scale: 1, tone: "ok" },
        { actor: "sum3", tone: "none", at: "with" },
        { actor: "use3", tone: "none", at: "with" },
      ],
    },
    {
      caption: "每一格只加一次，4 格就是 4 步，O(n)；從頭加的做法要 10 步。",
      focus: ["sum1", "sum2", "sum3", "sum4", "steps"],
      changes: [
        { actor: "in4", tone: "none" },
        { actor: "sum1", tone: "ok", at: "with" },
        { actor: "sum2", tone: "ok", at: "with" },
        { actor: "sum3", tone: "ok", at: "with" },
        { actor: "steps", opacity: 1 },
        { actor: "steps", pulse: true },
      ],
    },
  ],
};

export default scene;
