// Day 08, 「每個實例有自己的資料，方法只有一份」: two instances, milk and
// report, each with its own id, #title and #done, and the class Todo with
// the one copy of the methods both of them share. Values are the lesson's.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day08-instances-share",
  title: "資料各一份，方法只有一份",
  alt: '左邊上下兩張卡片是實例 milk（id: 1、#title: "買牛奶"、#done: false）和實例 report（id: 2、#title: "寫報告"、#done: false），各有自己的資料。右邊是類別 Todo 的卡片，列出 rename()、complete()、reopen()、changePriority()、toData()。兩個實例各有一條「共用」箭頭指向同一份方法。',
  floor: null,
  actors: [
    {
      id: "milk",
      kind: "card",
      x: 100,
      y: 74,
      w: 180,
      rows: 3,
      text: { tag: "實例 milk：自己的資料" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "report",
      kind: "card",
      x: 100,
      y: 222,
      w: 180,
      rows: 3,
      text: { tag: "實例 report：自己的資料" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "methods",
      kind: "card",
      x: 376,
      y: 148,
      w: 190,
      rows: 5,
      tint: "iris",
      text: { tag: "類別 Todo：方法只有一份" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "share-milk",
      kind: "arrow",
      x: 194,
      y: 80,
      dx: 82,
      dy: 38,
      opacity: 0,
    },
    {
      id: "share-milk-label",
      kind: "label",
      x: 232,
      y: 84,
      size: 13,
      text: { t: "共用" },
      opacity: 0,
    },
    {
      id: "share-report",
      kind: "arrow",
      x: 194,
      y: 216,
      dx: 82,
      dy: -36,
      opacity: 0,
    },
    {
      id: "share-report-label",
      kind: "label",
      x: 232,
      y: 220,
      size: 13,
      text: { t: "共用" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: '`new Todo(1, "買牛奶")` 建立實例 `milk`，它有自己的資料。',
      changes: [
        { actor: "milk", opacity: 1, scale: 1 },
        {
          actor: "milk",
          text: {
            r1: "id: 1",
            r2: '#title: "買牛奶"',
            r3: "#done: false",
          },
          typing: true,
        },
      ],
    },
    {
      caption:
        "再 `new` 一次，實例 `report` 也有自己的一份，和 `milk` 各自獨立。",
      changes: [
        { actor: "report", opacity: 1, scale: 1 },
        {
          actor: "report",
          text: {
            r1: "id: 2",
            r2: '#title: "寫報告"',
            r3: "#done: false",
          },
          typing: true,
        },
      ],
    },
    {
      caption:
        "方法定義在類別 `Todo` 上：`rename()`、`complete()` 這些只有一份。",
      changes: [
        { actor: "methods", opacity: 1, scale: 1 },
        {
          actor: "methods",
          text: {
            r1: "rename()",
            r2: "complete()",
            r3: "reopen()",
            r4: "changePriority()",
            r5: "toData()",
          },
          typing: true,
        },
      ],
    },
    {
      caption:
        "兩個實例共用同一份方法：不管建立幾個實例，`complete()` 都只有一份。",
      changes: [
        { actor: "share-milk", opacity: 1, tone: "active" },
        { actor: "share-report", opacity: 1, tone: "active", at: "with" },
        { actor: "share-milk-label", opacity: 1, at: "with" },
        { actor: "share-report-label", opacity: 1, at: "with" },
        { actor: "methods", pulse: true },
      ],
    },
    {
      caption: "資料跟著實例走：有幾個實例，就有幾份 `#title`、`#done`。",
      changes: [
        { actor: "share-milk", tone: "none" },
        { actor: "share-report", tone: "none", at: "with" },
        {
          actor: "milk",
          text: {
            r2: { text: '#title: "買牛奶"', tone: "active" },
            r3: { text: "#done: false", tone: "active" },
          },
          at: "with",
        },
        {
          actor: "report",
          text: {
            r2: { text: '#title: "寫報告"', tone: "active" },
            r3: { text: "#done: false", tone: "active" },
          },
          at: "with",
        },
        { actor: "milk", pulse: true },
        { actor: "report", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
