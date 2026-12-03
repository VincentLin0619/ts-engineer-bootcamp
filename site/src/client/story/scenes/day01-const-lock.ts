// Day 01, 「變數：幫值取名字」: a `const` name tag cannot be peeled off.
// `courseName` is locked to "TypeScript 入門"; the commented-out line at the
// end of examples/02-variables.ts tries to point it at "另一門課", and
// `bun check` stops it with TS2588 (步驟 2).

import type { StoryScene } from "../types.ts";

// The name tag, its arrow and the value stand in one column on the right.
const COLUMN = 360;
const LATER = 'courseName = "另一門課";';

const scene: StoryScene = {
  id: "day01-const-lock",
  title: "const：名牌貼上就撕不下來",
  alt: '上面是程式 const courseName = "TypeScript 入門"。右邊的名牌 courseName 用一條鎖定的箭頭指向下面的值 TypeScript 入門。第二行想把它改成 "另一門課"，左下的終端機執行 bun check，回報錯誤 TS2588，名牌留在原地。',
  floor: null,
  actors: [
    {
      id: "code",
      kind: "card",
      x: 240,
      y: 52,
      w: 316,
      rows: 2,
      tint: "iris",
      text: { tag: "程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "squiggle",
      kind: "squiggle",
      x: 184,
      y: 83,
      w: 170,
      opacity: 0,
    },
    {
      id: "flaw",
      kind: "badge",
      glyph: "cross",
      x: 372,
      y: 74,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "name",
      kind: "pill",
      x: COLUMN,
      y: 124,
      w: 96,
      tint: "foam",
      text: { t: "courseName" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "lock",
      kind: "arrow",
      x: COLUMN,
      y: 142,
      dx: 0,
      dy: 36,
      opacity: 0,
    },
    {
      id: "value",
      kind: "cell",
      x: COLUMN,
      y: 206,
      w: 150,
      text: { v: "TypeScript 入門" },
      opacity: 0,
    },
    {
      id: "term",
      kind: "terminal",
      x: 130,
      y: 240,
      w: 200,
      rows: 2,
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "`const courseName = ...` 宣告一個不會再改的名字。",
      changes: [
        { actor: "code", opacity: 1, scale: 1 },
        {
          actor: "code",
          text: {
            r1: {
              text: 'const courseName = "TypeScript 入門";',
              tone: "active",
            },
          },
          typing: true,
        },
      ],
    },
    {
      caption: "名牌 `courseName` 貼在值 `TypeScript 入門` 上。",
      changes: [
        { actor: "value", opacity: 1 },
        { actor: "name", opacity: 1, scale: 1 },
        { actor: "lock", opacity: 1 },
      ],
    },
    {
      caption: "用 `const` 宣告的變數不能重新指派，名牌一貼上就撕不下來。",
      changes: [
        {
          actor: "lock",
          tone: "active",
          text: { t: "鎖定，不能改指向別的值" },
        },
        { actor: "lock", pulse: true },
      ],
    },
    {
      caption: '範例最後被註解掉的那行，想把它改指向 `"另一門課"`。',
      changes: [
        {
          actor: "code",
          text: { r1: 'const courseName = "TypeScript 入門";' },
        },
        {
          actor: "code",
          text: { r2: { text: LATER, tone: "active" } },
          typing: true,
        },
        { actor: "lock", tone: "none", at: "with" },
      ],
    },
    {
      caption: "`bun check` 回報錯誤 `TS2588`：`const` 不能重新指派。",
      focus: ["term"],
      changes: [
        { actor: "term", opacity: 1, scale: 1 },
        { actor: "term", text: { l1: "$ bun check" }, typing: true },
        {
          actor: "term",
          text: { l2: { text: "error: TS2588", tone: "error" } },
        },
        {
          actor: "code",
          text: { r2: { text: LATER, tone: "error" } },
          at: "with",
        },
        { actor: "squiggle", opacity: 1, at: "with" },
        { actor: "flaw", opacity: 1, scale: 1 },
        { actor: "name", pulse: true, at: "with" },
        { actor: "lock", tone: "active", at: "with" },
      ],
    },
  ],
};

export default scene;
