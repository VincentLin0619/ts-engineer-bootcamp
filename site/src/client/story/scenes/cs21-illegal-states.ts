// CS 21, 「讓不合法的狀態寫不出來」: `done` and an optional `doneAt` give
// 2 × 2 = 4 shapes, and only two make sense. Rewritten as a sum type, the
// two sensible ones become `kind: "open"` and `kind: "done"` (which always
// carries `doneAt`), and the other two cannot be written: `bun check`
// stops them.

import type { StoryScene } from "../types.ts";

// The four combinations, one card per row.
const ROW_Y = [68, 140, 212, 284] as const;
const COMBO_X = 100;
// Marks at the right end of each combination's meaning.
const MARK_X = 178;
// Arrows start just right of the cards.
const FROM_X = 201;
const AFTER_X = 355;

const scene: StoryScene = {
  id: "cs21-illegal-states",
  title: "不合理的狀態寫不出來",
  alt: '左邊列出 done 和 doneAt 的四種組合：done: false 沒有 doneAt 是還沒做、done: true 有 doneAt 是某天做完了，打勾；done: false 有 doneAt 是沒做完卻有完成時間、done: true 沒有 doneAt 是做完了卻不知道哪天，打叉。改成和型別後，右邊只剩 kind: "open" 和一定帶著 doneAt 的 kind: "done"，打叉的兩種寫不出來，bun check 擋下。',
  height: 330,
  floor: null,
  actors: [
    {
      id: "combos",
      kind: "pill",
      x: COMBO_X,
      y: 18,
      w: 190,
      text: { t: "done 和 doneAt 的四種組合" },
      opacity: 0,
    },
    {
      id: "open-old",
      kind: "card",
      x: COMBO_X,
      y: ROW_Y[0],
      w: 190,
      rows: 1,
      text: { tag: "done: false，沒有 doneAt", r1: "還沒做" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "done-old",
      kind: "card",
      x: COMBO_X,
      y: ROW_Y[1],
      w: 190,
      rows: 1,
      text: { tag: "done: true，有 doneAt", r1: "某天做完了" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "odd-1",
      kind: "card",
      x: COMBO_X,
      y: ROW_Y[2],
      w: 190,
      rows: 1,
      text: { tag: "done: false，有 doneAt", r1: "沒做完，卻有完成時間" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "odd-2",
      kind: "card",
      x: COMBO_X,
      y: ROW_Y[3],
      w: 190,
      rows: 1,
      text: { tag: "done: true，沒有 doneAt", r1: "做完了，卻不知道哪天" },
      opacity: 0,
      scale: 0.94,
    },
    ...ROW_Y.map((y, row) => ({
      id: `mark-${row + 1}`,
      kind: "badge" as const,
      glyph: row < 2 ? ("check" as const) : ("cross" as const),
      x: MARK_X,
      y: y + 10,
      opacity: 0,
      scale: 0.6,
    })),
    {
      id: "to-open",
      kind: "arrow",
      x: FROM_X,
      y: ROW_Y[0],
      dx: 78,
      dy: 0,
      text: { t: "改成和型別" },
      opacity: 0,
    },
    {
      id: "to-done",
      kind: "arrow",
      x: FROM_X,
      y: ROW_Y[1],
      dx: 78,
      dy: 0,
      text: { t: "改成和型別" },
      opacity: 0,
    },
    {
      id: "to-none-1",
      kind: "arrow",
      x: FROM_X,
      y: ROW_Y[2],
      dx: 73,
      dy: 26,
      opacity: 0,
    },
    {
      id: "to-none-2",
      kind: "arrow",
      x: FROM_X,
      y: ROW_Y[3],
      dx: 73,
      dy: -26,
      opacity: 0,
    },
    // One label shared by the two arrows that meet at 「寫不出來」.
    {
      id: "to-none-label",
      kind: "label",
      x: 232,
      y: 248,
      size: 13,
      text: { t: "改成和型別" },
      opacity: 0,
    },
    {
      id: "open-new",
      kind: "pill",
      x: AFTER_X,
      y: ROW_Y[0],
      w: 140,
      text: { t: '寫成 kind: "open"' },
      opacity: 0,
    },
    {
      id: "done-new",
      kind: "pill",
      x: AFTER_X,
      y: ROW_Y[1],
      w: 140,
      text: { t: '寫成 kind: "done"' },
      opacity: 0,
    },
    {
      id: "done-new-note",
      kind: "label",
      x: AFTER_X,
      y: 166,
      size: 13,
      text: { t: "一定帶著 doneAt" },
      opacity: 0,
    },
    {
      id: "none",
      kind: "card",
      x: AFTER_X,
      y: 248,
      w: 150,
      rows: 1,
      tint: "love",
      text: { tag: "寫不出來", r1: "bun check 擋下" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "blocked",
      kind: "badge",
      glyph: "cross",
      x: 414,
      y: 228,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "`done` 有 2 種，`doneAt` 有和沒有 2 種：共 2 × 2 = 4 種組合。",
      changes: [{ actor: "combos", opacity: 1, tone: "active" }],
    },
    {
      caption: "其中兩種合理：還沒做，和某天做完了。",
      changes: [
        { actor: "combos", tone: "none" },
        { actor: "open-old", opacity: 1, scale: 1, at: "with" },
        { actor: "done-old", opacity: 1, scale: 1, at: 200 },
        { actor: "mark-1", opacity: 1, scale: 1 },
        { actor: "mark-2", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "另外兩種說不通：沒做完卻有完成時間、做完了卻不知道哪天。",
      changes: [
        { actor: "odd-1", opacity: 1, scale: 1, tone: "error" },
        { actor: "odd-2", opacity: 1, scale: 1, tone: "error", at: 200 },
        { actor: "mark-3", opacity: 1, scale: 1 },
        { actor: "mark-4", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: '改成和型別：還沒做，寫成 `kind: "open"`。',
      changes: [
        { actor: "to-open", opacity: 1, tone: "active" },
        { actor: "open-new", opacity: 1 },
      ],
    },
    {
      caption: '某天做完了，寫成 `kind: "done"`，一定帶著 `doneAt`。',
      changes: [
        { actor: "to-open", tone: "none" },
        { actor: "to-done", opacity: 1, tone: "active", at: "with" },
        { actor: "done-new", opacity: 1 },
        { actor: "done-new-note", opacity: 1 },
      ],
    },
    {
      caption: "不合理的兩種寫不出來：硬要寫，`bun check` 會擋下。",
      changes: [
        { actor: "to-done", tone: "none" },
        { actor: "to-none-1", opacity: 1, at: "with" },
        { actor: "to-none-2", opacity: 1, at: "with" },
        { actor: "to-none-label", opacity: 1, at: "with" },
        { actor: "none", opacity: 1, scale: 1 },
        { actor: "blocked", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "形狀只剩 1 + 1 = 2 種，兩種都合理。",
      changes: [
        { actor: "open-new", tone: "ok", pulse: true },
        { actor: "done-new", tone: "ok", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
