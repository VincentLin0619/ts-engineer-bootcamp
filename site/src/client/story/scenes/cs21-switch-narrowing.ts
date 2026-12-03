// CS 21, 「用標籤分辨，用 `switch` 取出資料」: inside `canPay`, what
// `payment` is narrowed to in each `case`. The card at the bottom lists the
// three kinds of `Payment`; each case lights the one kind left and says what
// can be read, and `default` leaves nothing: `never`.

import type { StoryScene } from "../types.ts";

const COL = 240;

// The three kinds of Payment, as rows of the narrowed card.
const CASH = '"cash"';
const CARD = '"card"：last4';
const EASY = '"easycard"：cardId、balance';

const scene: StoryScene = {
  id: "cs21-switch-narrowing",
  title: "switch 依標籤縮小型別",
  alt: "最上面是 payment 是 Payment：三種之一，還不知道是哪一種，旁邊一個問號。往下看標籤，到 switch (payment.kind)。下面的卡片列出三種付款方式：case cash 時只亮現金、沒有其他資料；case card 時亮信用卡、可以讀 last4；case easycard 時亮悠遊卡、可以讀 cardId、balance；default 時三種都暗掉，剩下 never，交給 assertNever。",
  height: 330,
  floor: null,
  actors: [
    {
      id: "payment",
      kind: "card",
      x: COL,
      y: 40,
      w: 200,
      rows: 1,
      text: { tag: "payment 是 Payment", r1: "三種之一，還不知道是哪一種" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "unknown",
      kind: "badge",
      glyph: "question",
      x: 322,
      y: 26,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "look",
      kind: "arrow",
      x: COL,
      y: 78,
      dx: 0,
      dy: 22,
      text: { t: "看標籤" },
      opacity: 0,
    },
    {
      id: "switch",
      kind: "pill",
      x: COL,
      y: 116,
      w: 180,
      text: { t: "switch (payment.kind)" },
      opacity: 0,
    },
    {
      id: "case",
      kind: "arrow",
      x: COL,
      y: 135,
      dx: 0,
      dy: 32,
      text: { t: 'case "cash"' },
      opacity: 0,
    },
    {
      id: "narrowed",
      kind: "card",
      x: COL,
      y: 245,
      w: 260,
      rows: 4,
      blankAfter: 3,
      text: {
        tag: "縮小成現金那一種",
        r1: { text: CASH, tone: "active" },
        r2: { text: CARD, tone: "dim" },
        r3: { text: EASY, tone: "dim" },
        r4: { text: "沒有其他資料", tone: "ok" },
      },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "`payment` 是 `Payment`：三種之一，還不知道是哪一種。",
      changes: [
        { actor: "payment", opacity: 1, scale: 1 },
        { actor: "unknown", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "先看標籤：`switch (payment.kind)`。",
      changes: [
        { actor: "look", opacity: 1 },
        { actor: "switch", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: '`case "cash"`：縮小成現金那一種，沒有其他資料。',
      changes: [
        { actor: "switch", tone: "none" },
        { actor: "case", opacity: 1, tone: "active", at: "with" },
        { actor: "narrowed", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: '`case "card"`：縮小成信用卡那一種，可以讀 `last4`。',
      changes: [
        { actor: "case", text: { t: 'case "card"' } },
        {
          actor: "narrowed",
          text: {
            tag: "縮小成信用卡那一種",
            r1: { text: CASH, tone: "dim" },
            r2: { text: CARD, tone: "active" },
            r4: { text: "可以讀 last4", tone: "ok" },
          },
        },
        { actor: "narrowed", pulse: true },
      ],
    },
    {
      caption:
        '`case "easycard"`：縮小成悠遊卡那一種，可以讀 `cardId`、`balance`。',
      changes: [
        { actor: "case", text: { t: 'case "easycard"' } },
        {
          actor: "narrowed",
          text: {
            tag: "縮小成悠遊卡那一種",
            r2: { text: CARD, tone: "dim" },
            r3: { text: EASY, tone: "active" },
            r4: { text: "可以讀 cardId、balance", tone: "ok" },
          },
        },
        { actor: "narrowed", pulse: true },
      ],
    },
    {
      caption: "`default`：什麼都不剩，型別是 `never`，交給 `assertNever`。",
      changes: [
        { actor: "case", text: { t: "default" } },
        {
          actor: "narrowed",
          text: {
            tag: "什麼都不剩：never",
            r3: { text: EASY, tone: "dim" },
            r4: { text: "交給 assertNever", tone: "active" },
          },
        },
        { actor: "narrowed", pulse: true },
      ],
    },
  ],
};

export default scene;
