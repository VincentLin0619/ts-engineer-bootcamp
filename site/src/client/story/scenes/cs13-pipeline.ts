// CS 13, 「從文字到執行：讀懂一句話」: the stations from source text to a
// result. tokenizer cuts the text into tokens, parser builds a syntax tree,
// type checking checks the meaning; then a compiler turns the tree into
// another program, or an interpreter runs the tree directly.

import type { StoryScene } from "../types.ts";

// The main column, and where the two exits sit.
const COL = 150;
const ROW = { src: 40, tokens: 130, tree: 220, out: 316 } as const;
const CHECKED_X = 364;
const COMPILED_X = 230;
const RESULT_X = 414;

const scene: StoryScene = {
  id: "cs13-pipeline",
  title: "從原始碼到執行的幾站",
  alt: "左上是原始碼，只是一段文字。往下經過 tokenizer 斷詞變成一串 token，經過 parser 分析結構變成語法樹；往右經過型別檢查變成檢查過的語法樹。最後分成兩條路：編譯器把它翻成機器碼或 JavaScript，直譯器直接照著樹做，得到執行結果。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "src",
      kind: "box",
      icon: "file",
      x: COL,
      y: ROW.src,
      w: 110,
      text: { t: "原始碼" },
    },
    {
      id: "src-note",
      kind: "label",
      x: COL + 65,
      y: ROW.src,
      size: 14,
      anchor: "start",
      text: { t: "一段文字" },
      opacity: 0,
    },
    {
      id: "to-tokens",
      kind: "arrow",
      x: COL,
      y: ROW.src + 28,
      dx: 0,
      dy: 34,
      text: { t: "tokenizer" },
      opacity: 0,
    },
    {
      id: "tokens",
      kind: "box",
      icon: "contract",
      x: COL,
      y: ROW.tokens,
      w: 140,
      text: { t: "一串 token" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-tree",
      kind: "arrow",
      x: COL,
      y: ROW.tokens + 28,
      dx: 0,
      dy: 34,
      text: { t: "parser" },
      opacity: 0,
    },
    {
      id: "tree",
      kind: "box",
      icon: "cube",
      x: COL,
      y: ROW.tree,
      w: 110,
      text: { t: "語法樹" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-checked",
      kind: "arrow",
      x: COL + 59,
      y: ROW.tree,
      dx: 66,
      dy: 0,
      text: { t: "型別檢查" },
      opacity: 0,
    },
    {
      id: "checked",
      kind: "box",
      icon: "check",
      x: CHECKED_X,
      y: ROW.tree,
      w: 170,
      text: { t: "檢查過的語法樹" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-compiled",
      kind: "arrow",
      x: CHECKED_X - 30,
      y: ROW.tree + 28,
      dx: -50,
      dy: 40,
      side: "left",
      text: { t: "編譯器" },
      opacity: 0,
    },
    {
      id: "compiled",
      kind: "box",
      icon: "file",
      x: COMPILED_X,
      y: ROW.out,
      w: 210,
      text: { t: "機器碼或 JavaScript" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-result",
      kind: "arrow",
      x: CHECKED_X + 30,
      y: ROW.tree + 28,
      dx: 40,
      dy: 40,
      side: "right",
      text: { t: "直譯器" },
      opacity: 0,
    },
    {
      id: "result",
      kind: "box",
      icon: "terminal",
      x: RESULT_X,
      y: ROW.out,
      w: 120,
      text: { t: "執行結果" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "交給 `bun run` 的原始碼，其實只是一段文字。",
      changes: [
        { actor: "src", tone: "active", pulse: true },
        { actor: "src-note", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "第一站 tokenizer 斷詞：把文字切成一串 token。",
      changes: [
        { actor: "src", tone: "none" },
        { actor: "to-tokens", opacity: 1, tone: "active", at: "with" },
        { actor: "tokens", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "第二站 parser 分析結構：把一串 token 組成一棵語法樹。",
      changes: [
        { actor: "to-tokens", tone: "none" },
        { actor: "to-tree", opacity: 1, tone: "active", at: "with" },
        { actor: "tree", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "第三站型別檢查：看意思通不通，得到檢查過的語法樹。",
      focus: ["to-checked", "checked"],
      changes: [
        { actor: "to-tree", tone: "none" },
        { actor: "to-checked", opacity: 1, tone: "active", at: "with" },
        { actor: "checked", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "三站都過，程式才算讀懂；編譯器把樹翻成另一種程式。",
      changes: [
        { actor: "to-checked", tone: "none" },
        { actor: "to-compiled", opacity: 1, tone: "active", at: "with" },
        { actor: "compiled", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "另一條路是直譯器：直接照著樹做，算出執行結果。",
      changes: [
        { actor: "to-compiled", tone: "none" },
        { actor: "to-result", opacity: 1, tone: "active", at: "with" },
        { actor: "result", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "每一站只做一件事；`bun check` 走完前三站就停下來，列出錯誤。",
      focus: ["checked"],
      changes: [
        { actor: "to-result", tone: "dim" },
        { actor: "to-compiled", tone: "dim", at: "with" },
        { actor: "compiled", tone: "dim", at: "with" },
        { actor: "result", tone: "dim", at: "with" },
        { actor: "checked", tone: "active", pulse: true },
      ],
    },
  ],
};

export default scene;
