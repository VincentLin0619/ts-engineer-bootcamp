// CS 18, 「鎖與死結」: the lock flowchart told with the kitchen's one key.
// Cook A locks first, enters the critical section and updates the
// whiteboard; cook B finds the lock in A's hands and waits, tries again
// once A unlocks, and then does the same. Both increments land: count is 2.

import type { StoryScene } from "../types.ts";

const A = 80;
const B = 400;
const HOOK = { x: 240, y: 146 } as const;
const HELD_Y = 232;

const scene: StoryScene = {
  id: "cs18-lock-flow",
  title: "一次只有一個人拿得到鎖",
  alt: "牆上掛著唯一的一把鎖，上面是白板 count = 0。廚師 A 想改白板，先上鎖，鎖空著就拿走，進入臨界區段；廚師 B 也來上鎖，鎖在 A 手上，只好等待。A 讀、寫，count 變成 1，解鎖還回去。B 再試一次，拿到鎖，讀到 1、寫回 2，再解鎖。",
  actors: [
    {
      id: "board",
      kind: "card",
      x: 240,
      y: 50,
      w: 190,
      rows: 1,
      text: { tag: "白板（共用的資料）", r1: "count = 0" },
    },
    {
      id: "hook",
      kind: "cell",
      x: HOOK.x,
      y: HOOK.y,
      w: 60,
      tint: "muted",
      text: { i: "牆上的掛鉤" },
    },
    {
      id: "lock",
      kind: "pill",
      x: HOOK.x,
      y: HOOK.y,
      w: 44,
      tint: "gold",
      text: { t: "鎖" },
    },
    { id: "a", kind: "person", x: A, y: 226, text: { label: "廚師 A" } },
    { id: "b", kind: "person", x: B, y: 226, text: { label: "廚師 B" } },
    {
      id: "step-a",
      kind: "pill",
      x: A,
      y: 150,
      w: 130,
      tint: "foam",
      opacity: 0,
    },
    {
      id: "step-b",
      kind: "pill",
      x: B,
      y: 150,
      w: 130,
      tint: "foam",
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "廚師 A 想改白板上共用的資料，先上鎖：鎖空著嗎？",
      changes: [
        { actor: "a", tone: "active", pulse: true },
        { actor: "step-a", opacity: 1, text: { t: "上鎖：鎖空著嗎？" } },
      ],
    },
    {
      caption: "鎖空著：A 拿走鎖，進入臨界區段。",
      changes: [
        { actor: "lock", x: A + 50, y: HELD_Y, arc: 30, dur: 900 },
        {
          actor: "step-a",
          text: { t: { text: "空著：拿走鎖", tone: "ok" } },
          at: "with",
        },
        { actor: "hook", tone: "dim" },
      ],
    },
    {
      caption: "B 也想改白板，先上鎖：鎖在 A 手上，只好等待。",
      changes: [
        { actor: "b", tone: "active", pulse: true },
        { actor: "step-b", opacity: 1, text: { t: "上鎖：鎖空著嗎？" } },
        {
          actor: "step-b",
          text: { t: "在 A 手上：等待" },
          at: 1100,
        },
        { actor: "b", tone: "none" },
      ],
    },
    {
      caption: "A 在臨界區段裡讀、寫：`count` 從 0 變成 1。",
      focus: ["board", "step-a"],
      changes: [
        { actor: "step-a", text: { t: "讀、寫 count" } },
        { actor: "board", pulse: true },
        {
          actor: "board",
          text: { r1: { text: "count = 1", tone: "ok" } },
        },
      ],
    },
    {
      caption: "A 做完了：解鎖，把鎖還回去。",
      changes: [
        { actor: "step-a", text: { t: "解鎖：還回去" } },
        { actor: "lock", x: HOOK.x, y: HOOK.y, arc: 30, dur: 900 },
        { actor: "hook", tone: "none", at: "with" },
        { actor: "a", tone: "none", at: "with" },
      ],
    },
    {
      caption: "B 再試一次：鎖空著了，B 拿走鎖。",
      changes: [
        { actor: "step-a", opacity: 0 },
        { actor: "b", tone: "active", at: "with" },
        {
          actor: "step-b",
          text: { t: { text: "再試一次：空著", tone: "ok" } },
          at: "with",
        },
        { actor: "lock", x: B - 50, y: HELD_Y, arc: 30, dur: 900 },
        { actor: "hook", tone: "dim", at: "with" },
      ],
    },
    {
      caption: "B 讀到 1、寫回 2，再解鎖：最後是 2，沒有少加。",
      focus: ["board", "lock", "step-b"],
      changes: [
        { actor: "step-b", text: { t: "讀、寫 count" } },
        {
          actor: "board",
          text: { r1: { text: "count = 2", tone: "ok" } },
          at: "with",
        },
        { actor: "board", pulse: true },
        { actor: "step-b", text: { t: "解鎖：還回去" } },
        { actor: "lock", x: HOOK.x, y: HOOK.y, arc: 30, dur: 900 },
        { actor: "hook", tone: "none", at: "with" },
        { actor: "b", tone: "none", at: "with" },
      ],
    },
  ],
};

export default scene;
