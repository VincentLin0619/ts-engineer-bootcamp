// Day 10, 「分層架構與相依方向」: the mainline's layers built from the top
// down. CLI calls TodoService, TodoService calls the TodoRepository
// contract, InMemoryTodoRepository implements the contract (the dashed arrow
// points up) and reads and writes the storage, today an array in memory.

import type { StoryScene } from "../types.ts";

const COL = 160;
const Y = { cli: 36, service: 120, contract: 204, memory: 288 } as const;
// The envelope rides in the empty right-hand part of each box.
const MAIL_X = 236;

const scene: StoryScene = {
  id: "day10-layer-dependencies",
  title: "CLI → Service → Repository",
  alt: "由上往下一層一層出現：CLI、TodoService、TodoRepository（合約），之間是「呼叫」箭頭，一個信封沿著呼叫往下走。最下面的 InMemoryTodoRepository 用一條往上指的虛線箭頭 implements 合約，並用「讀寫」箭頭連到右邊的儲存位置。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "cli",
      kind: "box",
      icon: "terminal",
      x: COL,
      y: Y.cli,
      w: 236,
      text: { t: "CLI" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "call-1",
      kind: "arrow",
      x: COL,
      y: Y.cli + 26,
      dx: 0,
      dy: 32,
      text: { t: "呼叫" },
      opacity: 0,
    },
    {
      id: "service",
      kind: "box",
      icon: "gear",
      x: COL,
      y: Y.service,
      w: 236,
      text: { t: "TodoService" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "call-2",
      kind: "arrow",
      x: COL,
      y: Y.service + 26,
      dx: 0,
      dy: 32,
      text: { t: "呼叫" },
      opacity: 0,
    },
    {
      id: "contract",
      kind: "box",
      icon: "contract",
      x: COL,
      y: Y.contract,
      w: 236,
      text: { t: "TodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      // Dashed, pointing up at the contract: the implementation depends on it.
      id: "impl",
      kind: "arrow",
      dashed: true,
      x: COL,
      y: Y.memory - 26,
      dx: 0,
      dy: -32,
      opacity: 0,
    },
    {
      id: "impl-label",
      kind: "label",
      x: COL - 12,
      y: Y.memory - 38,
      size: 13,
      anchor: "end",
      text: { t: "implements" },
      opacity: 0,
    },
    {
      id: "memory",
      kind: "box",
      icon: "cube",
      x: COL,
      y: Y.memory,
      w: 236,
      text: { t: "InMemoryTodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "rw",
      kind: "arrow",
      x: COL + 120,
      y: Y.memory,
      dx: 76,
      dy: 0,
      text: { t: "讀寫" },
      opacity: 0,
    },
    {
      id: "storage",
      kind: "database",
      x: 400,
      y: 280,
      text: { label: "儲存位置" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "mail",
      kind: "envelope",
      x: MAIL_X,
      y: Y.cli,
      opacity: 0,
      scale: 0.8,
    },
  ],
  beats: [
    {
      caption: "最上層是 CLI（`cli.ts`）：把文字指令變成方法呼叫。",
      changes: [{ actor: "cli", opacity: 1, scale: 1 }],
    },
    {
      caption: "CLI 呼叫 `TodoService`：每個功能的步驟、跨多筆資料的規則。",
      changes: [
        { actor: "call-1", opacity: 1 },
        { actor: "service", opacity: 1, scale: 1, at: "with" },
        { actor: "mail", opacity: 1, dur: 200 },
        { actor: "mail", y: Y.service, arc: 18, dur: 800 },
      ],
    },
    {
      caption: "Service 呼叫 `TodoRepository`：存取資料的合約。",
      changes: [
        { actor: "call-2", opacity: 1 },
        { actor: "contract", opacity: 1, scale: 1, at: "with" },
        { actor: "mail", y: Y.contract, arc: 18, dur: 800 },
      ],
    },
    {
      caption: "`InMemoryTodoRepository` 是合約的實作：`implements` 往上指。",
      changes: [
        { actor: "mail", opacity: 0 },
        { actor: "memory", opacity: 1, scale: 1 },
        { actor: "impl", opacity: 1, tone: "active" },
        { actor: "impl-label", opacity: 1, at: "with" },
        { actor: "impl", tone: "none", at: 2000 },
      ],
    },
    {
      caption: "實作負責讀寫儲存位置：今天是記憶體裡的陣列。",
      changes: [
        { actor: "rw", opacity: 1 },
        { actor: "storage", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "相依只能由上往下：換掉最下面的實作，上面兩層都不用改。",
      focus: ["service", "memory"],
      changes: [
        { actor: "memory", pulse: true },
        { actor: "impl", tone: "active", at: "with" },
        { actor: "cli", tone: "ok" },
        { actor: "service", tone: "ok", at: "with" },
      ],
    },
  ],
};

export default scene;
