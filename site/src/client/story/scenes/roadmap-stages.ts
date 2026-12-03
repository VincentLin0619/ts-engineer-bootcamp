// ROADMAP.md, 「階段總覽」: the road after the three weeks, one stage per
// beat. Each stage is a stop on a line; you walk to it along the ground.
// The last stop, 「持續進行」, runs alongside all the others, shown as a
// flowing line under every stop.

import type { StoryScene } from "../types.ts";

// x of each stop, left to right, and the height of the line of stops.
const STOPS = [45, 123, 201, 279, 357, 435] as const;
const LINE_Y = 108;

const STAGES = [
  { stage: "第一階段", topic: "已完成" },
  { stage: "第二階段", topic: "前端基礎" },
  { stage: "第三階段", topic: "前端框架" },
  { stage: "第四階段", topic: "後端深化" },
  { stage: "第五階段", topic: "協作與上線" },
  { stage: "持續進行", topic: "" },
] as const;

function at(index: number): number {
  return STOPS[index] ?? 0;
}

const scene: StoryScene = {
  id: "roadmap-stages",
  title: "三週之後的路線",
  alt: "一排六個站，從左到右是：第一階段（已完成）、第二階段前端基礎、第三階段前端框架、第四階段後端深化、第五階段協作與上線、持續進行。站與站之間用箭頭連起來，你沿著地面一站一站往右走；最後，持續進行的那條虛線從頭延伸到尾。",
  height: 280,
  floor: 250,
  actors: [
    {
      id: "always",
      kind: "wire",
      x: at(0),
      y: LINE_Y + 36,
      dx: at(5) - at(0),
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    ...STAGES.flatMap((item, index): StoryScene["actors"] => [
      {
        id: `n${index + 1}`,
        kind: "node",
        x: at(index),
        y: LINE_Y,
        r: 18,
        tint: "muted",
        tone: index === 0 ? "ok" : "none",
        opacity: 0,
        scale: 0.7,
      },
      {
        id: `s${index + 1}`,
        kind: "label",
        x: at(index),
        y: 44,
        size: 13,
        text: { t: item.stage },
        opacity: 0,
      },
      {
        id: `t${index + 1}`,
        kind: "label",
        x: at(index),
        y: 66,
        size: 14,
        text: {
          t: index === 0 ? { text: item.topic, tone: "ok" } : item.topic,
        },
        opacity: 0,
      },
    ]),
    ...STOPS.slice(1).map((x, index): StoryScene["actors"][number] => ({
      id: `a${index + 1}`,
      kind: "arrow",
      x: at(index) + 20,
      y: LINE_Y,
      dx: x - at(index) - 40,
      dy: 0,
      opacity: 0,
    })),
    { id: "you", kind: "person", x: at(0), y: 206, text: { label: "你" } },
  ],
  beats: [
    {
      caption: "第一階段已完成：三週課程學的 TypeScript、CRUD、物件導向。",
      changes: [
        { actor: "n1", opacity: 1, scale: 1 },
        { actor: "s1", opacity: 1, at: "with" },
        { actor: "t1", opacity: 1, at: "with" },
        { actor: "you", pulse: true },
      ],
    },
    {
      caption: "第二階段：前端基礎，幫 Day 16 的 Todo API 做一個網頁介面。",
      changes: [
        { actor: "a1", opacity: 1 },
        { actor: "n2", opacity: 1, scale: 1, tone: "active" },
        { actor: "s2", opacity: 1, at: "with" },
        { actor: "t2", opacity: 1, at: "with" },
        { actor: "you", x: at(1), at: "with" },
      ],
    },
    {
      caption: "第三階段：前端框架，用 React 重寫第二階段的介面。",
      changes: [
        { actor: "n2", tone: "none" },
        { actor: "a2", opacity: 1, at: "with" },
        { actor: "n3", opacity: 1, scale: 1, tone: "active" },
        { actor: "s3", opacity: 1, at: "with" },
        { actor: "t3", opacity: 1, at: "with" },
        { actor: "you", x: at(2), at: "with" },
      ],
    },
    {
      caption: "第四階段：後端深化，把 Todo API 做到可以給真實使用者用。",
      changes: [
        { actor: "n3", tone: "none" },
        { actor: "a3", opacity: 1, at: "with" },
        { actor: "n4", opacity: 1, scale: 1, tone: "active" },
        { actor: "s4", opacity: 1, at: "with" },
        { actor: "t4", opacity: 1, at: "with" },
        { actor: "you", x: at(3), at: "with" },
      ],
    },
    {
      caption: "第五階段：協作與上線，和其他工程師一起工作，並把程式部署出去。",
      changes: [
        { actor: "n4", tone: "none" },
        { actor: "a4", opacity: 1, at: "with" },
        { actor: "n5", opacity: 1, scale: 1, tone: "active" },
        { actor: "s5", opacity: 1, at: "with" },
        { actor: "t5", opacity: 1, at: "with" },
        { actor: "you", x: at(4), at: "with" },
      ],
    },
    {
      caption: "持續進行：電腦科學基礎、讀別人的程式，和上面的階段同時進行。",
      focus: ["a5", "n6", "s6", "you"],
      changes: [
        { actor: "n5", tone: "none" },
        { actor: "a5", opacity: 1, at: "with" },
        { actor: "n6", opacity: 1, scale: 1, tone: "active" },
        { actor: "s6", opacity: 1, at: "with" },
        { actor: "you", x: at(5), at: "with" },
        { actor: "always", opacity: 1, tone: "active" },
      ],
    },
  ],
};

export default scene;
