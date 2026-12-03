// CS 18, 「event loop 在哪裡」: the lesson's `withdraw` race. The phone and
// the ATM both check `balance` before their `await Bun.sleep(...)`, both
// see 100, and when they wake up neither checks again: 100 − 80 = 20,
// then 20 − 80 = −60. Follows the sequence diagram message by message.

import type { StoryScene } from "../types.ts";

const ROW_Y = 64;

const scene: StoryScene = {
  id: "cs18-check-then-act",
  title: "await 前檢查，await 後扣款",
  alt: "中間是變數 balance，一開始是 100；左邊是手機，右邊是 ATM。手機看到 100，夠領 80，在 await Bun.sleep(100) 暫停；ATM 也看到 100，在 await Bun.sleep(50) 暫停。50 毫秒後 ATM 扣款，剩下 20；100 毫秒後手機不再檢查就扣款，剩下 −60。",
  floor: null,
  actors: [
    {
      id: "phone",
      kind: "box",
      icon: "user",
      x: 85,
      y: ROW_Y,
      w: 110,
      text: { t: "手機" },
    },
    {
      id: "atm",
      kind: "box",
      icon: "user",
      x: 395,
      y: ROW_Y,
      w: 110,
      text: { t: "ATM" },
    },
    {
      id: "balance",
      kind: "cell",
      x: 240,
      y: ROW_Y,
      w: 72,
      text: { v: "100", i: "balance" },
    },
    {
      id: "phone-to",
      kind: "arrow",
      x: 144,
      y: ROW_Y,
      dx: 54,
      dy: 0,
      opacity: 0,
    },
    {
      id: "atm-to",
      kind: "arrow",
      x: 336,
      y: ROW_Y,
      dx: -54,
      dy: 0,
      opacity: 0,
    },
    {
      id: "phone-paused",
      kind: "pill",
      x: 85,
      y: 112,
      w: 60,
      text: { t: "暫停" },
      opacity: 0,
    },
    {
      id: "atm-paused",
      kind: "pill",
      x: 395,
      y: 112,
      w: 60,
      text: { t: "暫停" },
      opacity: 0,
    },
    {
      id: "phone-log",
      kind: "card",
      x: 120,
      y: 210,
      w: 210,
      rows: 3,
      text: { tag: "手機的 withdraw" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "atm-log",
      kind: "card",
      x: 360,
      y: 210,
      w: 210,
      rows: 3,
      text: { tag: "ATM 的 withdraw" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "alert",
      kind: "badge",
      glyph: "alert",
      x: 272,
      y: 36,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "手機先檢查：看到 `balance` 是 100，夠領 80。",
      changes: [
        { actor: "phone", tone: "active" },
        { actor: "phone-to", opacity: 1, tone: "active", at: "with" },
        { actor: "balance", pulse: true },
        { actor: "phone-log", opacity: 1, scale: 1 },
        {
          actor: "phone-log",
          text: { r1: "看到 100，夠領 80" },
          typing: true,
        },
      ],
    },
    {
      caption: "接著遇到 `await Bun.sleep(100)`：手機在這裡暫停。",
      changes: [
        { actor: "phone-to", opacity: 0.35, tone: "none" },
        {
          actor: "phone-log",
          text: { r2: { text: "await Bun.sleep(100)", tone: "active" } },
          typing: true,
        },
        { actor: "phone", tone: "dim" },
        { actor: "phone-paused", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "暫停的空檔，ATM 插進來檢查：也看到 100，也夠領 80。",
      changes: [
        { actor: "atm", tone: "active" },
        { actor: "atm-to", opacity: 1, tone: "active", at: "with" },
        { actor: "balance", pulse: true },
        { actor: "atm-log", opacity: 1, scale: 1 },
        {
          actor: "atm-log",
          text: { r1: "看到 100，也夠領 80" },
          typing: true,
        },
      ],
    },
    {
      caption: "ATM 也遇到 `await Bun.sleep(50)`，在這裡暫停。",
      changes: [
        { actor: "atm-to", opacity: 0.35, tone: "none" },
        {
          actor: "atm-log",
          text: { r2: { text: "await Bun.sleep(50)", tone: "active" } },
          typing: true,
        },
        { actor: "atm", tone: "dim" },
        { actor: "atm-paused", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "50 毫秒到了：ATM 醒來直接扣款，100 − 80，剩下 20。",
      changes: [
        { actor: "atm-paused", opacity: 0 },
        { actor: "atm", tone: "active", at: "with" },
        {
          actor: "atm-log",
          text: { r2: "await Bun.sleep(50)" },
          at: "with",
        },
        { actor: "atm-to", opacity: 1, tone: "active" },
        {
          actor: "atm-log",
          text: { r3: "100 − 80，剩下 20" },
          typing: true,
          at: "with",
        },
        { actor: "balance", text: { v: "20" } },
        { actor: "balance", pulse: true },
      ],
    },
    {
      caption: "100 毫秒到了：手機不再檢查就扣款，20 − 80，剩下 −60。",
      focus: ["phone-log", "phone-to", "balance"],
      changes: [
        { actor: "atm", tone: "none" },
        { actor: "atm-to", opacity: 0.35, tone: "none", at: "with" },
        { actor: "phone-paused", opacity: 0, at: "with" },
        { actor: "phone", tone: "active", at: "with" },
        {
          actor: "phone-log",
          text: { r2: "await Bun.sleep(100)" },
          at: "with",
        },
        { actor: "phone-to", opacity: 1, tone: "active" },
        {
          actor: "phone-log",
          text: { r3: { text: "20 − 80，剩下 −60", tone: "error" } },
          typing: true,
          at: "with",
        },
        { actor: "balance", text: { v: "−60" }, tone: "error" },
        { actor: "balance", pulse: true },
      ],
    },
    {
      caption: "兩邊都在 `await` 之前檢查，醒來後誰也沒有再檢查一次。",
      focus: ["balance", "alert"],
      changes: [
        { actor: "phone", tone: "none" },
        { actor: "phone-to", opacity: 0.35, tone: "none", at: "with" },
        {
          actor: "phone-log",
          text: { r1: { text: "看到 100，夠領 80", tone: "error" } },
          at: "with",
        },
        {
          actor: "atm-log",
          text: { r1: { text: "看到 100，也夠領 80", tone: "error" } },
          at: "with",
        },
        { actor: "alert", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
