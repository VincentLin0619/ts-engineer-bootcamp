// Day 06, 「用 bun:test 寫測試」: the three steps every test has, using the
// first test in examples/todo/store.test.ts (「空陣列時回傳 1」). The code
// lines appear with their step; Assert then branches to pass, and to fail
// when nextId is broken on purpose as in 步驟 4 (`+ 1` changed to `+ 2`).

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day06-arrange-act-assert",
  title: "測試的三個步驟",
  alt: "上排三個標籤 Arrange 準備、Act 執行、Assert 驗證，用箭頭連起來；下面的 store.test.ts 隨著每一步多出一行：建立空陣列、呼叫 nextId、expect(id).toBe(1)。符合預期時走到 pass；把 nextId 改成加 2 之後不符合，走到 fail，印出 Expected: 1 與 Received: 2。",
  floor: null,
  actors: [
    {
      id: "arrange",
      kind: "pill",
      x: 62,
      y: 36,
      w: 104,
      text: { t: "Arrange 準備" },
      opacity: 0,
    },
    { id: "to-act", kind: "arrow", x: 118, y: 36, dx: 38, dy: 0, opacity: 0 },
    {
      id: "act",
      kind: "pill",
      x: 198,
      y: 36,
      w: 76,
      text: { t: "Act 執行" },
      opacity: 0,
    },
    {
      id: "to-assert",
      kind: "arrow",
      x: 240,
      y: 36,
      dx: 38,
      dy: 0,
      opacity: 0,
    },
    {
      id: "assert",
      kind: "pill",
      x: 330,
      y: 36,
      w: 96,
      tint: "gold",
      text: { t: "Assert 驗證" },
      opacity: 0,
    },
    {
      id: "to-pass",
      kind: "arrow",
      x: 330,
      y: 52,
      dx: 0,
      dy: 42,
      text: { t: "符合" },
      opacity: 0,
    },
    {
      id: "pass",
      kind: "pill",
      x: 330,
      y: 112,
      w: 64,
      tint: "pine",
      text: { t: "pass" },
      opacity: 0,
    },
    {
      id: "to-fail",
      kind: "arrow",
      x: 364,
      y: 52,
      dx: 54,
      dy: 42,
      side: "right",
      text: { t: "不符合" },
      opacity: 0,
    },
    {
      id: "fail",
      kind: "pill",
      x: 430,
      y: 112,
      w: 56,
      tint: "love",
      text: { t: "fail" },
      opacity: 0,
    },
    {
      id: "report",
      kind: "card",
      x: 400,
      y: 198,
      w: 130,
      rows: 2,
      tint: "love",
      text: { tag: "fail 時印出" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "test",
      kind: "file",
      x: 170,
      y: 168,
      w: 222,
      rows: 5,
      text: { name: "store.test.ts", badge: "TS" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "Arrange 準備：替測試「空陣列時回傳 1」建立要用的資料。",
      changes: [
        { actor: "arrange", opacity: 1, tone: "active" },
        { actor: "test", opacity: 1, scale: 1, at: "with" },
        {
          actor: "test",
          text: { l1: { text: "const todos: Todo[] = [];", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "Act 執行：呼叫要測試的函式一次，也就是 `nextId(todos)`。",
      changes: [
        { actor: "arrange", tone: "none" },
        {
          actor: "test",
          text: { l1: "const todos: Todo[] = [];" },
          at: "with",
        },
        { actor: "to-act", opacity: 1, at: "with" },
        { actor: "act", opacity: 1, tone: "active" },
        {
          actor: "test",
          text: { l3: { text: "const id = nextId(todos);", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "Assert 驗證：`expect(結果)` 符合預期嗎？",
      changes: [
        { actor: "act", tone: "none" },
        {
          actor: "test",
          text: { l3: "const id = nextId(todos);" },
          at: "with",
        },
        { actor: "to-assert", opacity: 1, at: "with" },
        { actor: "assert", opacity: 1, tone: "active" },
        {
          actor: "test",
          text: { l5: { text: "expect(id).toBe(1);", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "`id` 是 1，符合預期：這個測試 pass。",
      changes: [
        { actor: "to-pass", opacity: 1 },
        { actor: "pass", opacity: 1, tone: "ok" },
        {
          actor: "test",
          text: { l5: { text: "expect(id).toBe(1);", tone: "ok" } },
          at: "with",
        },
      ],
    },
    {
      caption:
        "把 `nextId` 的 `+ 1` 改成 `+ 2`：不符合，fail，印出 Expected 與 Received。",
      focus: ["fail", "report"],
      changes: [
        { actor: "pass", tone: "dim" },
        { actor: "to-pass", tone: "dim", at: "with" },
        {
          actor: "test",
          text: { l5: { text: "expect(id).toBe(1);", tone: "error" } },
          at: "with",
        },
        { actor: "to-fail", opacity: 1 },
        { actor: "fail", opacity: 1, tone: "error" },
        { actor: "report", opacity: 1, scale: 1 },
        {
          actor: "report",
          text: { r1: "Expected: 1", r2: "Received: 2" },
          typing: true,
        },
      ],
    },
    {
      caption: "每個測試都是這三步，用空行隔開；一個測試只檢查一種情況。",
      focus: ["act", "test"],
      changes: [
        { actor: "assert", tone: "none" },
        { actor: "arrange", pulse: true, at: "with" },
        { actor: "act", pulse: true, at: 300 },
        { actor: "assert", pulse: true, at: 600 },
      ],
    },
  ],
};

export default scene;
