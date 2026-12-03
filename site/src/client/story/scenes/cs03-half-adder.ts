// CS 03, 「邏輯閘：用開關做判斷」: the half adder. Bits A and B both go
// into an XOR gate and an AND gate; XOR gives this digit of the answer, AND
// gives the carry for the next digit on the left. Worked with 1 + 1, the
// lesson's own exercise: this digit 0, carry 1, together `10` (2).

import type { StoryScene } from "../types.ts";

const GATE_X = 250;
const OUT_X = 400;

const scene: StoryScene = {
  id: "cs03-half-adder",
  title: "半加器：兩個位元相加",
  alt: "左邊是位元 A 和位元 B，都是 1。兩個位元各有一條線送進上面的 XOR 閘，也各有一條線送進下面的 AND 閘。XOR 輸出 0，是這一位的答案；AND 輸出 1，是交給左邊下一位的進位。進位在左、這一位在右，合起來是 10。",
  floor: null,
  actors: [
    {
      id: "a",
      kind: "cell",
      x: 64,
      y: 100,
      text: { v: "1", i: "位元 A" },
      opacity: 0,
    },
    {
      id: "b",
      kind: "cell",
      x: 64,
      y: 200,
      text: { v: "1", i: "位元 B" },
      opacity: 0,
    },
    // Wires into the gates: each bit feeds both of them.
    { id: "ax", kind: "arrow", x: 90, y: 94, dx: 96, dy: -30, opacity: 0 },
    { id: "bx", kind: "arrow", x: 90, y: 192, dx: 96, dy: -120, opacity: 0 },
    { id: "an", kind: "arrow", x: 90, y: 108, dx: 96, dy: 120, opacity: 0 },
    { id: "bn", kind: "arrow", x: 90, y: 206, dx: 96, dy: 30, opacity: 0 },
    {
      id: "xor",
      kind: "box",
      icon: "fn",
      x: GATE_X,
      y: 60,
      w: 120,
      text: { t: "XOR 閘" },
      opacity: 0,
    },
    {
      id: "xor-rule",
      kind: "label",
      x: GATE_X,
      y: 22,
      size: 13,
      text: { t: "剛好一個是 1 才輸出 1" },
      opacity: 0,
    },
    {
      id: "and",
      kind: "box",
      icon: "fn",
      x: GATE_X,
      y: 240,
      w: 120,
      text: { t: "AND 閘" },
      opacity: 0,
    },
    {
      id: "and-rule",
      kind: "label",
      x: GATE_X,
      y: 282,
      size: 13,
      text: { t: "兩個都是 1 才輸出 1" },
      opacity: 0,
    },
    {
      id: "xs",
      kind: "arrow",
      x: 312,
      y: 60,
      dx: 54,
      dy: 0,
      text: { t: "輸出" },
      opacity: 0,
    },
    {
      id: "sum",
      kind: "cell",
      x: OUT_X,
      y: 60,
      text: { v: "0", i: "這一位的答案" },
      opacity: 0,
    },
    {
      id: "nc",
      kind: "arrow",
      x: 312,
      y: 240,
      dx: 54,
      dy: 0,
      text: { t: "輸出" },
      opacity: 0,
    },
    {
      id: "carry",
      kind: "cell",
      x: OUT_X,
      y: 240,
      text: { v: "1", i: "進位，交給左邊下一位" },
      opacity: 0,
    },
    // Copies that meet in the middle to spell the two-digit answer.
    {
      id: "carry-digit",
      kind: "cell",
      x: OUT_X,
      y: 240,
      w: 44,
      text: { v: "1" },
      opacity: 0,
    },
    {
      id: "sum-digit",
      kind: "cell",
      x: OUT_X,
      y: 60,
      w: 44,
      text: { v: "0" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "半加器把兩個位元相加。這裡算 1 + 1：A 是 1，B 也是 1。",
      changes: [
        { actor: "a", opacity: 1 },
        { actor: "b", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "A 和 B 一起送進 XOR 閘：剛好一個是 1，才輸出 1。",
      changes: [
        { actor: "ax", opacity: 1 },
        { actor: "bx", opacity: 1 },
        { actor: "xor", opacity: 1, tone: "active" },
        { actor: "xor-rule", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "A 也送進 AND 閘，B 也一起送進：兩個都是 1，才輸出 1。",
      changes: [
        { actor: "xor", tone: "none" },
        { actor: "an", opacity: 1 },
        { actor: "bn", opacity: 1 },
        { actor: "and", opacity: 1, tone: "active" },
        { actor: "and-rule", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "XOR 的輸出是這一位的答案：1 XOR 1 ＝ 0。",
      changes: [
        { actor: "and", tone: "none" },
        { actor: "xor", tone: "active", at: "with" },
        { actor: "xs", opacity: 1 },
        { actor: "sum", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "AND 的輸出是進位，交給左邊下一位：1 AND 1 ＝ 1。",
      changes: [
        { actor: "xor", tone: "none" },
        { actor: "and", tone: "active", at: "with" },
        { actor: "nc", opacity: 1 },
        { actor: "carry", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "進位在左、這一位在右：合起來是 `10`，也就是十進位的 2。",
      changes: [
        { actor: "and", tone: "none" },
        { actor: "carry-digit", opacity: 1, tone: "ok", dur: 200 },
        { actor: "sum-digit", opacity: 1, tone: "ok", at: "with", dur: 200 },
        { actor: "carry-digit", x: 378, y: 150 },
        { actor: "sum-digit", x: 424, y: 150, at: "with" },
      ],
    },
  ],
};

export default scene;
