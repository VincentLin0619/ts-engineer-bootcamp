// Day 09, 「針對介面寫程式，不針對實作」: who depends on whom. `printAll()`
// uses the TodoRepository contract (solid arrow); InMemoryTodoRepository
// (today), JsonFileTodoRepository (Day 11) and SqliteTodoRepository
// (Day 12) each implement it (dashed arrows). Every arrow points at the
// contract, built up one beat at a time.

import type { StoryScene } from "../types.ts";

// The contract's right edge, where every dashed `implements` arrow ends.
const CONTRACT = { x: 110, y: 186, right: 204 } as const;
const IMPL_X = 354;
const IMPL_W = 236;
// Each `implements` arrow starts just left of its implementation's box.
const IMPL_LEFT = IMPL_X - IMPL_W / 2 - 4;
const ROW = [110, 196, 282] as const;

const scene: StoryScene = {
  id: "day09-program-to-interface",
  title: "所有箭頭都指向介面",
  alt: "左上是 printAll(repository)，它只認得合約，用實線箭頭「使用」左下的介面 TodoRepository。右邊一欄依序出現 InMemoryTodoRepository（今天）、JsonFileTodoRepository（Day 11）、SqliteTodoRepository（Day 12），各用一條虛線 implements 連到同一份介面。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "caller",
      kind: "box",
      icon: "fn",
      x: 118,
      y: 44,
      w: 216,
      text: { t: "printAll(repository)" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "knows",
      kind: "label",
      x: 118,
      y: 88,
      size: 14,
      text: { t: "只認得合約" },
      opacity: 0,
    },
    {
      id: "use",
      kind: "arrow",
      x: CONTRACT.x,
      y: 102,
      dx: 0,
      dy: 58,
      text: { t: "使用" },
      opacity: 0,
    },
    {
      id: "contract",
      kind: "box",
      icon: "contract",
      x: CONTRACT.x,
      y: CONTRACT.y,
      w: 184,
      text: { t: "TodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "iface",
      kind: "label",
      x: CONTRACT.x,
      y: 230,
      size: 14,
      text: { t: "介面（合約）" },
      opacity: 0,
    },
    {
      id: "impl-label",
      kind: "label",
      x: 214,
      y: 128,
      size: 13,
      anchor: "end",
      text: { t: "implements" },
      opacity: 0,
    },
    {
      id: "w-memory",
      kind: "arrow",
      dashed: true,
      x: IMPL_LEFT,
      y: ROW[0],
      dx: CONTRACT.right - IMPL_LEFT,
      dy: CONTRACT.y - 10 - ROW[0],
      opacity: 0,
    },
    {
      id: "w-json",
      kind: "arrow",
      dashed: true,
      x: IMPL_LEFT,
      y: ROW[1],
      dx: CONTRACT.right - IMPL_LEFT,
      dy: CONTRACT.y + 4 - ROW[1],
      opacity: 0,
    },
    {
      id: "w-sqlite",
      kind: "arrow",
      dashed: true,
      x: IMPL_LEFT,
      y: ROW[2],
      dx: CONTRACT.right - IMPL_LEFT,
      dy: CONTRACT.y + 18 - ROW[2],
      opacity: 0,
    },
    {
      id: "memory",
      kind: "box",
      icon: "cube",
      x: IMPL_X,
      y: ROW[0],
      w: IMPL_W,
      text: { t: "InMemoryTodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "json",
      kind: "box",
      icon: "cube",
      x: IMPL_X,
      y: ROW[1],
      w: IMPL_W,
      text: { t: "JsonFileTodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "sqlite",
      kind: "box",
      icon: "cube",
      x: IMPL_X,
      y: ROW[2],
      w: IMPL_W,
      text: { t: "SqliteTodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    // When each implementation arrives, pinned to its box's top edge.
    {
      id: "today",
      kind: "pill",
      x: 440,
      y: ROW[0] - 24,
      w: 48,
      text: { t: "今天" },
      opacity: 0,
    },
    {
      id: "day11",
      kind: "pill",
      x: 432,
      y: ROW[1] - 24,
      w: 64,
      text: { t: "Day 11" },
      opacity: 0,
    },
    {
      id: "day12",
      kind: "pill",
      x: 432,
      y: ROW[2] - 24,
      w: 64,
      text: { t: "Day 12" },
      opacity: 0,
    },
    {
      id: "same",
      kind: "badge",
      glyph: "check",
      x: 222,
      y: 24,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "`printAll()` 的參數型別寫成介面 `TodoRepository`：只認得合約。",
      changes: [
        { actor: "caller", opacity: 1, scale: 1 },
        { actor: "knows", opacity: 1 },
      ],
    },
    {
      caption: "實線是「使用」：`printAll()` 使用 `TodoRepository` 這份合約。",
      changes: [
        { actor: "use", opacity: 1 },
        { actor: "contract", opacity: 1, scale: 1 },
        { actor: "iface", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "虛線是「實作」：今天的 `InMemoryTodoRepository` 遵守它。",
      focus: ["memory", "w-memory"],
      changes: [
        { actor: "memory", opacity: 1, scale: 1 },
        { actor: "today", opacity: 1, at: "with" },
        { actor: "w-memory", opacity: 1, tone: "active" },
        { actor: "impl-label", opacity: 1, at: "with" },
        { actor: "w-memory", tone: "none", at: 1800 },
      ],
    },
    {
      caption:
        "Day 11 的 `JsonFileTodoRepository` 也 `implements` 同一份合約。",
      changes: [
        { actor: "json", opacity: 1, scale: 1 },
        { actor: "day11", opacity: 1, at: "with" },
        { actor: "w-json", opacity: 1, tone: "active" },
        { actor: "w-json", tone: "none", at: 1800 },
      ],
    },
    {
      caption: "Day 12 的 `SqliteTodoRepository` 也一樣：所有箭頭都指向介面。",
      changes: [
        { actor: "sqlite", opacity: 1, scale: 1 },
        { actor: "day12", opacity: 1, at: "with" },
        { actor: "w-sqlite", opacity: 1, tone: "active" },
        { actor: "w-sqlite", tone: "none", at: 1800 },
      ],
    },
    {
      caption: "換成哪一個實作，`printAll()` 都不用改：它只認識合約。",
      changes: [
        { actor: "contract", pulse: true },
        { actor: "caller", tone: "ok" },
        { actor: "same", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
