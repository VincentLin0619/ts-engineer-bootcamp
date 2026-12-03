// CS 17, 「兩個地方：書桌和書庫」: where the values of `borrowBook` live.
// The call's sheet (stack frame) sits on top of the main program's sheet;
// the object goes to the heap and `book` only holds a reference to it.
// On return the sheet is thrown away, but `myBook` holds a copy of the
// reference, so the object stays. Uses the lesson's own example.

import type { StoryScene } from "../types.ts";

// Where the reference leaves the sheet: the `book` row, and the object card.
const BOOK_ROW_Y = 156;
const STACK_EDGE = 186;
const HEAP_EDGE = 292;

const scene: StoryScene = {
  id: "cs17-stack-and-heap",
  title: "書桌與書庫：stack 和 heap",
  alt: '左邊是 stack（書桌），疊著主程式的筆記紙和 borrowBook 的筆記紙；右邊是 heap（書庫），放著物件 { title: "小王子", pages: 96 }。borrowBook 的 book 存的是指向物件的參考；return 之後 myBook 拿到同一個參考，borrowBook 的筆記紙整張丟掉，物件還留在 heap 裡。',
  floor: null,
  actors: [
    {
      id: "stack",
      kind: "pill",
      x: 104,
      y: 30,
      w: 112,
      tint: "foam",
      text: { t: "stack（書桌）" },
    },
    {
      id: "heap",
      kind: "pill",
      x: 374,
      y: 30,
      w: 108,
      tint: "gold",
      text: { t: "heap（書庫）" },
    },
    {
      id: "main",
      kind: "card",
      x: 104,
      y: 232,
      w: 164,
      rows: 1,
      text: { tag: "主程式的筆記紙", r1: "myBook" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "sheet",
      kind: "card",
      x: 104,
      y: 124,
      w: 164,
      rows: 3,
      text: { tag: "borrowBook 的筆記紙" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "object",
      kind: "card",
      x: 374,
      y: 150,
      w: 164,
      rows: 2,
      tint: "gold",
      text: { tag: "物件" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "ref-book",
      kind: "arrow",
      x: STACK_EDGE + 4,
      y: BOOK_ROW_Y,
      dx: HEAP_EDGE - STACK_EDGE - 8,
      dy: 0,
      text: { t: "參考" },
      opacity: 0,
    },
    {
      id: "ref-main",
      kind: "arrow",
      x: STACK_EDGE + 4,
      y: 242,
      dx: HEAP_EDGE - STACK_EDGE - 4,
      dy: -54,
      opacity: 0,
    },
    {
      id: "ref-main-note",
      kind: "label",
      x: 262,
      y: 238,
      size: 13,
      text: { t: "同一個參考" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "記憶體分兩區：stack 是書桌，heap 是書庫。主程式先有一張筆記紙。",
      changes: [
        { actor: "main", opacity: 1, scale: 1 },
        { actor: "stack", pulse: true, at: "with" },
      ],
    },
    {
      caption: "呼叫 `borrowBook`：書桌上疊一張新的筆記紙，放這次呼叫的變數。",
      changes: [
        { actor: "sheet", opacity: 1, scale: 1, tone: "active" },
        {
          actor: "sheet",
          text: { r1: 'title = "小王子"', r2: "pages = 96" },
          typing: true,
        },
      ],
    },
    {
      caption: "物件放進 heap（書庫）；`book` 存的只是參考，像一張借書單。",
      focus: ["ref-book", "object"],
      changes: [
        { actor: "sheet", text: { r3: "book" }, typing: true },
        { actor: "object", opacity: 1, scale: 1 },
        {
          actor: "object",
          text: { r1: 'title: "小王子"', r2: "pages: 96" },
          typing: true,
        },
        { actor: "ref-book", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "return 只交回參考：`myBook` 拿到同一張借書單的影本。",
      changes: [
        { actor: "ref-book", tone: "none" },
        { actor: "main", text: { r1: { text: "myBook", tone: "active" } } },
        { actor: "ref-main", opacity: 1, tone: "active", at: "with" },
        { actor: "ref-main-note", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "筆記紙整張丟掉，`pages` 這些變數跟著消失；物件還在 heap 裡。",
      focus: ["sheet"],
      changes: [
        { actor: "ref-main", tone: "none" },
        { actor: "sheet", tone: "dim", at: "with" },
        { actor: "ref-book", opacity: 0, at: 400 },
        { actor: "sheet", y: 104, opacity: 0, at: "with", dur: 600 },
      ],
    },
    {
      caption: "`myBook` 照著參考找到 heap 裡的物件，印出 `小王子 96`。",
      focus: ["ref-main", "object"],
      changes: [
        { actor: "ref-main", tone: "active" },
        { actor: "object", tone: "ok", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
