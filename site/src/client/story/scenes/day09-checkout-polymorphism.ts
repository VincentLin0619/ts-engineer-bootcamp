// Day 09, 「多型：同一個呼叫，不同的行為」: `checkout(method, 100)` is called
// twice. The first time `method` is a CashPayment instance, the second time
// an EasyCardPayment instance; the same line `method.pay(100)` runs a
// different `pay()` and returns a different string. Texts are the lesson's
// own (examples/02-polymorphism.ts).

import type { StoryScene } from "../types.ts";

// Where the call lands above each instance, and where results come back.
const CALL_Y = 160;
const BACK = { x: 240, y: 104 } as const;
const CASH_X = 116;
const CARD_X = 360;

const scene: StoryScene = {
  id: "day09-checkout-polymorphism",
  title: "同一行 method.pay(100)，兩種結果",
  floor: null,
  alt: "上方是函式 checkout(method, 100)，下方左右是 CashPayment 與 EasyCardPayment 的實例。第一次呼叫時 method 是 CashPayment 的實例，method.pay(100) 回傳「收現金 100 元」；第二次 method 換成 EasyCardPayment 的實例，同一行回傳「悠遊卡扣款 100 元，餘額 50 元」。",
  actors: [
    {
      id: "fn",
      kind: "box",
      icon: "fn",
      x: 240,
      y: 48,
      w: 230,
      text: { t: "checkout(method, 100)" },
    },
    {
      id: "cash",
      kind: "box",
      icon: "cube",
      x: CASH_X,
      y: 210,
      w: 200,
      text: { t: "CashPayment 的實例" },
    },
    {
      id: "card",
      kind: "box",
      icon: "cube",
      x: CARD_X,
      y: 210,
      w: 230,
      text: { t: "EasyCardPayment 的實例" },
    },
    // The parameter's name tag: it sits under whichever instance it is now.
    {
      id: "method",
      kind: "pill",
      x: BACK.x,
      y: BACK.y,
      w: 64,
      text: { t: "method" },
      opacity: 0,
    },
    {
      id: "call",
      kind: "pill",
      x: BACK.x,
      y: BACK.y,
      w: 132,
      tint: "foam",
      text: { t: "method.pay(100)" },
      opacity: 0,
    },
    {
      id: "res-cash",
      kind: "pill",
      x: CASH_X,
      y: CALL_Y,
      w: 108,
      tint: "pine",
      text: { t: "收現金 100 元" },
      opacity: 0,
    },
    {
      id: "res-card",
      kind: "pill",
      x: 330,
      y: CALL_Y,
      w: 216,
      tint: "pine",
      text: { t: "悠遊卡扣款 100 元，餘額 50 元" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "第一次呼叫：`method` 是 `CashPayment` 的實例。",
      changes: [
        { actor: "method", opacity: 1, dur: 200 },
        { actor: "method", x: CASH_X, y: 254, arc: 20, dur: 800 },
        { actor: "cash", tone: "active" },
      ],
    },
    {
      caption: "`checkout()` 裡只有一行 `method.pay(100)`，交給這個實例。",
      changes: [
        { actor: "call", opacity: 1, dur: 200 },
        { actor: "call", x: CASH_X, y: CALL_Y, arc: 24, dur: 900 },
        { actor: "cash", pulse: true },
      ],
    },
    {
      caption: '執行的是 `CashPayment` 的 `pay()`，回傳 `"收現金 100 元"`。',
      changes: [
        { actor: "call", opacity: 0 },
        { actor: "res-cash", opacity: 1, dur: 200 },
        { actor: "res-cash", x: BACK.x, y: BACK.y, arc: 24, dur: 900 },
        { actor: "fn", pulse: true },
      ],
    },
    {
      caption: "第二次呼叫：`method` 換成 `EasyCardPayment` 的實例。",
      focus: ["card"],
      changes: [
        { actor: "res-cash", opacity: 0 },
        { actor: "cash", tone: "dim", at: "with" },
        // Back to the start while invisible, ready for the second call.
        { actor: "call", x: BACK.x, y: BACK.y, dur: 10, at: "with" },
        { actor: "method", x: CARD_X, y: 254, arc: 20, dur: 900 },
        { actor: "card", tone: "active" },
      ],
    },
    {
      caption: "同一行 `method.pay(100)`，這次交給 `EasyCardPayment` 的實例。",
      changes: [
        { actor: "call", opacity: 1, dur: 200 },
        { actor: "call", x: CARD_X, y: CALL_Y, arc: 24, dur: 900 },
        { actor: "card", pulse: true },
      ],
    },
    {
      caption:
        '回傳 `"悠遊卡扣款 100 元，餘額 50 元"`：執行哪個 `pay()` 由實例自己決定。',
      changes: [
        { actor: "call", opacity: 0 },
        { actor: "res-card", opacity: 1, dur: 200 },
        { actor: "res-card", x: BACK.x, y: BACK.y, arc: 24, dur: 900 },
        { actor: "fn", pulse: true },
      ],
    },
  ],
};

export default scene;
