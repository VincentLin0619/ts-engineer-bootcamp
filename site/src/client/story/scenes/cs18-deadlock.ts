// CS 18, 「鎖與死結」: the knife and the cutting board, one of each. Cook A
// holds the knife and waits for the board; cook B holds the board and waits
// for the knife. The four arrows of the lesson's diagram close into a
// circle: a deadlock.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "cs18-deadlock",
  title: "死結：等待繞成一個圈",
  alt: "左邊是廚師 A，右邊是廚師 B，上面是砧板，下面是刀子。刀子在 A 手上，砧板在 B 手上；A 等著要砧板，B 等著要刀子。四個箭頭繞成一個圈，誰都不先放手，這就是死結。",
  floor: null,
  actors: [
    { id: "a", kind: "person", x: 100, y: 140, text: { label: "廚師 A" } },
    { id: "b", kind: "person", x: 380, y: 140, text: { label: "廚師 B" } },
    {
      id: "board",
      kind: "pill",
      x: 240,
      y: 46,
      w: 80,
      tint: "gold",
      text: { t: "砧板" },
      opacity: 0,
    },
    {
      id: "knife",
      kind: "pill",
      x: 240,
      y: 252,
      w: 80,
      tint: "gold",
      text: { t: "刀子" },
      opacity: 0,
    },
    // knife → A: held by A
    {
      id: "holds-a",
      kind: "arrow",
      x: 196,
      y: 246,
      dx: -70,
      dy: -74,
      opacity: 0,
    },
    {
      id: "holds-a-note",
      kind: "label",
      x: 128,
      y: 238,
      size: 13,
      text: { t: "在 A 手上" },
      opacity: 0,
    },
    // board → B: held by B
    {
      id: "holds-b",
      kind: "arrow",
      x: 284,
      y: 56,
      dx: 70,
      dy: 56,
      opacity: 0,
    },
    {
      id: "holds-b-note",
      kind: "label",
      x: 346,
      y: 64,
      size: 13,
      text: { t: "在 B 手上" },
      opacity: 0,
    },
    // A → board: A waits for it
    {
      id: "a-wants",
      kind: "arrow",
      x: 126,
      y: 112,
      dx: 70,
      dy: -56,
      opacity: 0,
    },
    {
      id: "a-wants-note",
      kind: "label",
      x: 138,
      y: 66,
      size: 13,
      text: { t: "等著要" },
      opacity: 0,
    },
    // B → knife: B waits for it
    {
      id: "b-wants",
      kind: "arrow",
      x: 354,
      y: 172,
      dx: -70,
      dy: 74,
      opacity: 0,
    },
    {
      id: "b-wants-note",
      kind: "label",
      x: 346,
      y: 238,
      size: 13,
      text: { t: "等著要" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "刀子和砧板各只有一套，一次只有一個人能用：等於各有一把鎖。",
      changes: [
        { actor: "board", opacity: 1 },
        { actor: "knife", opacity: 1, at: "with" },
        { actor: "board", pulse: true },
        { actor: "knife", pulse: true, at: "with" },
      ],
    },
    {
      caption: "廚師 A 先拿了刀子。",
      changes: [
        { actor: "holds-a", opacity: 1, tone: "active" },
        { actor: "holds-a-note", opacity: 1, at: "with" },
        { actor: "a", pulse: true },
      ],
    },
    {
      caption: "廚師 B 先拿了砧板。",
      changes: [
        { actor: "holds-a", tone: "none" },
        { actor: "holds-b", opacity: 1, tone: "active", at: "with" },
        { actor: "holds-b-note", opacity: 1, at: "with" },
        { actor: "b", pulse: true },
      ],
    },
    {
      caption: "A 接著要砧板，但砧板在 B 手上：A 只能等。",
      changes: [
        { actor: "holds-b", tone: "none" },
        { actor: "a-wants", opacity: 1, tone: "active", at: "with" },
        { actor: "a-wants-note", opacity: 1, at: "with" },
        { actor: "a", pulse: true },
      ],
    },
    {
      caption: "B 接著要刀子，但刀子在 A 手上：B 也只能等。",
      changes: [
        { actor: "a-wants", tone: "none" },
        { actor: "b-wants", opacity: 1, tone: "active", at: "with" },
        { actor: "b-wants-note", opacity: 1, at: "with" },
        { actor: "b", pulse: true },
      ],
    },
    {
      caption: "箭頭繞成一個圈，誰都不先放手：這叫做死結（deadlock）。",
      focus: ["holds-a", "holds-b", "a-wants", "b-wants"],
      changes: [
        { actor: "a-wants", tone: "error" },
        { actor: "holds-b", tone: "error", at: 200 },
        { actor: "b-wants", tone: "error", at: 400 },
        { actor: "holds-a", tone: "error", at: 600 },
        { actor: "a", tone: "error", at: 800 },
        { actor: "b", tone: "error", at: "with" },
      ],
    },
  ],
};

export default scene;
