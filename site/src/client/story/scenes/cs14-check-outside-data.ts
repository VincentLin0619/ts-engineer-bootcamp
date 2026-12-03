// CS 14, 「在執行時檢查外面來的資料」: data from a file, a form or the
// network. `bun check` cannot see its contents, so its type starts as
// `unknown`; code that runs checks every field with `typeof` and
// `Array.isArray`. All right: use it as a Todo, trusted from here on. One
// wrong: throw an error and keep it out of the program.

import type { StoryScene } from "../types.ts";

const COL = 240;
const ROW = { outside: 34, unknown: 122, check: 210, out: 300 } as const;
const TRUST_X = 120;
const REJECT_X = 360;

const scene: StoryScene = {
  id: "cs14-check-outside-data",
  title: "外面來的資料，進門先檢查",
  alt: "最上面是外面來的資料：檔案、表單、網路。bun check 看不到內容，所以型別先當成 unknown。執行時用 typeof、Array.isArray 檢查每個欄位都對嗎：都對，就當成 Todo 使用，從這裡開始型別可以相信；有一個不對，就拒絕、丟出錯誤，不讓它流進程式裡。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "outside",
      kind: "box",
      icon: "globe",
      x: COL,
      y: ROW.outside,
      w: 156,
      text: { t: "外面來的資料" },
    },
    {
      id: "outside-note",
      kind: "label",
      x: COL + 88,
      y: ROW.outside,
      size: 14,
      anchor: "start",
      text: { t: "檔案、表單、網路" },
      opacity: 0,
    },
    {
      id: "to-unknown",
      kind: "arrow",
      x: COL,
      y: ROW.outside + 28,
      dx: 0,
      dy: 32,
      text: { t: "bun check 看不到內容" },
      opacity: 0,
    },
    {
      id: "unknown",
      kind: "box",
      icon: "contract",
      x: COL,
      y: ROW.unknown,
      w: 200,
      text: { t: "型別先當成 unknown" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-check",
      kind: "arrow",
      x: COL,
      y: ROW.unknown + 28,
      dx: 0,
      dy: 32,
      text: { t: "執行時檢查" },
      opacity: 0,
    },
    {
      id: "check-tools",
      kind: "label",
      x: COL + 12,
      y: ROW.unknown + 44,
      size: 13,
      mono: true,
      anchor: "start",
      text: { t: "typeof、Array.isArray" },
      opacity: 0,
    },
    {
      id: "check",
      kind: "box",
      icon: "branch",
      x: COL,
      y: ROW.check,
      w: 182,
      text: { t: "每個欄位都對嗎？" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-trust",
      kind: "arrow",
      x: COL - 35,
      y: ROW.check + 28,
      dx: -40,
      dy: 34,
      side: "left",
      text: { t: "都對" },
      opacity: 0,
    },
    {
      id: "trust",
      kind: "box",
      icon: "check",
      x: TRUST_X,
      y: ROW.out,
      w: 170,
      text: { t: "當成 Todo 使用" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "trust-note",
      kind: "label",
      x: TRUST_X,
      y: ROW.out + 40,
      size: 13,
      text: { t: "從這裡開始型別可以相信" },
      opacity: 0,
    },
    {
      id: "to-reject",
      kind: "arrow",
      x: COL + 35,
      y: ROW.check + 28,
      dx: 40,
      dy: 34,
      side: "right",
      text: { t: "有一個不對" },
      opacity: 0,
    },
    {
      id: "reject",
      kind: "box",
      icon: "alert",
      x: REJECT_X,
      y: ROW.out,
      w: 168,
      tone: "error",
      text: { t: "拒絕：丟出錯誤" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "reject-note",
      kind: "label",
      x: REJECT_X,
      y: ROW.out + 40,
      size: 13,
      text: { t: "不讓它流進程式裡" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "外面來的資料：檔案的內容、使用者填的表單、網路送來的資料。",
      changes: [
        { actor: "outside", tone: "active", pulse: true },
        { actor: "outside-note", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`bun check` 看不到它們的內容，所以型別先當成 `unknown`。",
      changes: [
        { actor: "outside", tone: "none" },
        { actor: "to-unknown", opacity: 1, tone: "active", at: "with" },
        { actor: "unknown", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "進門時用會執行的程式檢查：`typeof`、`Array.isArray`。",
      changes: [
        { actor: "to-unknown", tone: "none" },
        { actor: "to-check", opacity: 1, tone: "active", at: "with" },
        { actor: "check-tools", opacity: 1, at: "with" },
        { actor: "check", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "每個欄位都對，才當成 `Todo` 使用：從這裡開始型別可以相信。",
      changes: [
        { actor: "to-check", tone: "none" },
        { actor: "to-trust", opacity: 1, tone: "active", at: "with" },
        { actor: "trust", opacity: 1, scale: 1, tone: "ok" },
        { actor: "trust-note", opacity: 1 },
      ],
    },
    {
      caption: "有一個不對就拒絕：丟出錯誤，不讓它流進程式裡。",
      changes: [
        { actor: "to-trust", tone: "none" },
        { actor: "to-reject", opacity: 1, tone: "active", at: "with" },
        { actor: "reject", opacity: 1, scale: 1 },
        { actor: "reject-note", opacity: 1 },
      ],
    },
  ],
};

export default scene;
