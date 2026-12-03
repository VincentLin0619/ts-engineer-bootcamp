// CS 16 §6 「廣度優先搜尋：一圈一圈往外找」: the BFS flowchart run on the
// lesson's example, from 善導寺 to 小南門. The queue is CS 11's array plus a
// head index: stations are only ever added at the end and never move; taking
// one out reads the cell `head` points at and moves `head` one cell right,
// and served cells go dim. Under the array, brackets show each station's
// 站數 (always 0, then 1, then 2, then 3). The Set below fills up in the
// order stations were queued. Neighbours are looked at in the order of the
// lesson's adjacency list, exactly as the lesson's table goes.

import type { ActorSpec, Change, StoryScene } from "../types.ts";

const STATIONS = [
  { id: "sd", name: "善導寺", hops: 0 },
  { id: "tm", name: "台北車站", hops: 1 },
  { id: "zs", name: "中山", hops: 2 },
  { id: "ntu", name: "台大醫院", hops: 2 },
  { id: "xm", name: "西門", hops: 2 },
  { id: "bm", name: "北門", hops: 3 },
  { id: "cks", name: "中正紀念堂", hops: 3 },
  { id: "xnm", name: "小南門", hops: 3 },
] as const;

type StationId = (typeof STATIONS)[number]["id"];

const ROW_Y = 150;
// Each cell is just wide enough for its name (15-unit text, 15 per
// character), so all eight fit in one row.
const GAP = 3;
const LEFT = 10;
const WIDTH = STATIONS.map((station) => station.name.length * 15 + 6);
const CENTRE = WIDTH.map(
  (w, index) =>
    LEFT +
    WIDTH.slice(0, index).reduce((sum, before) => sum + before + GAP, 0) +
    w / 2,
);
const END = LEFT + WIDTH.reduce((sum, w) => sum + w + GAP, 0);

/** Where `head` points: a cell, or just past the last one. */
function headX(index: number): number {
  return CENTRE[index] ?? END + 14;
}

// The head arrow comes down onto the top of a cell; its label sits above it,
// kept inside the stage when the arrow is past the last cell.
const HEAD_TOP = 94;
const HEAD_LABEL_Y = 84;
function headLabelX(index: number): number {
  return Math.min(headX(index), 444);
}

// The Set: two rows of four, filled in the order stations were queued.
const SET_X = [120, 200, 280, 360] as const;
const SET_Y = [282, 312] as const;

/** A station in the array, hidden just right of its cell until queued. */
function cell(index: number): ActorSpec {
  const station = STATIONS[index];
  if (!station) throw new Error(`no station ${index}`);
  return {
    id: station.id,
    kind: "cell",
    x: (CENTRE[index] ?? 0) + 24,
    y: ROW_Y,
    w: WIDTH[index],
    text: { v: station.name, i: String(index) },
    opacity: 0,
  };
}

/** The same station in the Set. */
function remembered(index: number): ActorSpec {
  const station = STATIONS[index];
  if (!station) throw new Error(`no station ${index}`);
  return {
    id: `set-${station.id}`,
    kind: "pill",
    x: SET_X[index % 4] ?? 0,
    y: SET_Y[Math.floor(index / 4)] ?? 0,
    w: 74,
    tint: "gold",
    text: { t: station.name },
    opacity: 0,
    scale: 0.6,
  };
}

/** A bracket and 「站數 N」 under the cells first..last. */
function ring(hops: number, first: number, last: number): ActorSpec[] {
  const left = (CENTRE[first] ?? 0) - (WIDTH[first] ?? 0) / 2;
  const right = (CENTRE[last] ?? 0) + (WIDTH[last] ?? 0) / 2;
  return [
    {
      id: `ring-${hops}`,
      kind: "bar",
      x: (left + right) / 2,
      y: 210,
      w: right - left,
      h: 4,
      opacity: 0,
    },
    {
      id: `ring-${hops}-tag`,
      kind: "label",
      x: (left + right) / 2,
      y: 228,
      size: 13,
      text: { t: `站數 ${hops}` },
      opacity: 0,
    },
  ];
}

/** Show a 站數 bracket (with the first station of that ring). */
function showRing(hops: number): Change[] {
  return [
    { actor: `ring-${hops}`, opacity: 1, at: "with" },
    { actor: `ring-${hops}-tag`, opacity: 1, at: "with" },
  ];
}

/** A neighbour not in the Set yet: into the Set, then onto the array's end. */
function enqueue(id: StationId): Change[] {
  const index = STATIONS.findIndex((station) => station.id === id);
  return [
    { actor: id, x: CENTRE[index], opacity: 1, dur: 520 },
    { actor: `set-${id}`, opacity: 1, scale: 1, at: "with" },
  ];
}

/**
 * Take a station out: the one served before goes dim, the cell at `head`
 * lights up and shows in 「取出」, and `head` moves one cell right. Nothing
 * in the array moves.
 */
function takeOut(previous: StationId | undefined, head: number): Change[] {
  const station = STATIONS[head];
  if (!station) throw new Error(`no station ${head}`);
  return [
    ...(previous ? [{ actor: previous, tone: "dim" } as const] : []),
    { actor: station.id, tone: "active", pulse: true },
    { actor: "now", text: { t: station.name } },
    { actor: "head", x: headX(head + 1), dur: 520 },
    {
      actor: "head-tag",
      x: headLabelX(head + 1),
      text: { t: `head = ${head + 1}` },
      dur: 520,
      at: "with",
    },
  ];
}

const scene: StoryScene = {
  id: "cs16-bfs-queue",
  title: "廣度優先搜尋：佇列與 Set",
  alt: "從善導寺找小南門。中間一排格子是佇列的陣列，箭頭 head 指著隊頭；站只會加在陣列最後面，格子從不移動。取出一站就是讀 head 指的那一格、head 往右一格，取出過的格子變淡；它還沒進過 Set 的相鄰站排到最後面，也記進下面的 Set。格子下面標出站數 0、1、2、3。依序取出善導寺、台北車站、中山、台大醫院、西門、北門、中正紀念堂，最後取出小南門，它就是終點，回傳 3。佇列空了還沒碰到終點時，就回傳 -1。",
  height: 340,
  floor: null,
  actors: [
    {
      id: "out-tag",
      kind: "label",
      x: 24,
      y: 33,
      size: 14,
      anchor: "start",
      text: { t: "取出" },
    },
    {
      id: "now",
      kind: "pill",
      x: 106,
      y: 28,
      w: 90,
      tint: "foam",
      text: { t: "" },
    },
    {
      id: "status",
      kind: "label",
      x: 162,
      y: 33,
      size: 14,
      anchor: "start",
      text: { t: "" },
    },
    {
      id: "found",
      kind: "badge",
      glyph: "check",
      x: 148,
      y: 8 + 13,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "from",
      kind: "label",
      x: 466,
      y: 28,
      size: 14,
      anchor: "end",
      text: { t: "起點：善導寺" },
    },
    {
      id: "goal",
      kind: "label",
      x: 466,
      y: 52,
      size: 14,
      anchor: "end",
      text: { t: "終點：小南門" },
    },
    {
      id: "head",
      kind: "arrow",
      x: headX(0),
      y: HEAD_TOP,
      dx: 0,
      dy: ROW_Y - 25 - HEAD_TOP,
      tone: "active",
      opacity: 0,
    },
    {
      id: "head-tag",
      kind: "label",
      x: headLabelX(0),
      y: HEAD_LABEL_Y,
      size: 13,
      mono: true,
      text: { t: { text: "head = 0", tone: "active" } },
      opacity: 0,
    },
    ...STATIONS.map((_, index) => cell(index)),
    ...ring(0, 0, 0),
    ...ring(1, 1, 1),
    ...ring(2, 2, 4),
    ...ring(3, 5, 7),
    {
      id: "set-tag",
      kind: "label",
      x: 240,
      y: 258,
      size: 13,
      text: { t: "Set（排進過佇列的站）" },
    },
    ...STATIONS.map((_, index) => remembered(index)),
  ],
  beats: [
    {
      caption: "起點善導寺排進佇列（站數 0）並記進 Set；`head` 指著隊頭。",
      changes: [
        ...enqueue("sd"),
        ...showRing(0),
        { actor: "head", opacity: 1 },
        { actor: "head-tag", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "佇列裡還有站：取出隊頭的善導寺，`head` 往右一格。不是終點。",
      changes: [
        ...takeOut(undefined, 0),
        { actor: "status", text: { t: "不是終點" }, typing: true },
      ],
    },
    {
      caption: "台北車站還沒進過 Set：記進 Set，站數加一，排到隊尾。",
      changes: [...enqueue("tm"), ...showRing(1)],
    },
    {
      caption: "取出台北車站：中山、台大醫院、西門排到隊尾，善導寺已在 Set。",
      changes: [
        ...takeOut("sd", 1),
        ...enqueue("zs"),
        ...showRing(2),
        ...enqueue("ntu"),
        ...enqueue("xm"),
        { actor: "set-sd", tone: "active", pulse: true },
      ],
      focus: ["head", "zs", "xm"],
    },
    {
      caption: "依序取出中山、台大醫院、西門，各排進一站，站數都是 3。",
      changes: [
        { actor: "set-sd", tone: "none" },
        ...takeOut("tm", 2),
        ...enqueue("bm"),
        ...showRing(3),
        ...takeOut("zs", 3),
        ...enqueue("cks"),
        ...takeOut("ntu", 4),
        ...enqueue("xnm"),
      ],
      focus: ["bm", "xnm"],
    },
    {
      caption: "取出北門、中正紀念堂：相鄰站都進過 Set 了，沒有新的站。",
      changes: [
        ...takeOut("xm", 5),
        { actor: "set-xm", tone: "active", pulse: true },
        { actor: "set-zs", tone: "active", pulse: true, at: "with" },
        ...takeOut("bm", 6),
        { actor: "set-ntu", tone: "active", pulse: true },
        { actor: "set-xnm", tone: "active", pulse: true, at: "with" },
      ],
      focus: ["bm", "cks", "set-ntu"],
    },
    {
      caption: "取出小南門：它就是終點，回傳它的站數 3。",
      changes: [
        { actor: "set-xm", tone: "none" },
        { actor: "set-zs", tone: "none", at: "with" },
        { actor: "set-ntu", tone: "none", at: "with" },
        { actor: "set-xnm", tone: "none", at: "with" },
        ...takeOut("cks", 7),
        { actor: "xnm", tone: "ok" },
        {
          actor: "status",
          text: { t: { text: "就是終點：回傳 3", tone: "ok" } },
        },
        { actor: "found", opacity: 1, scale: 1, at: "with" },
      ],
      focus: ["now", "status"],
    },
    {
      caption: "要是佇列空了還沒碰到終點，就是到不了：回傳 -1。",
      changes: [
        { actor: "xnm", tone: "dim" },
        { actor: "now", tone: "dim", at: "with" },
        { actor: "found", opacity: 0, at: "with" },
        { actor: "head", pulse: true },
        {
          actor: "status",
          text: { t: "若佇列空了：到不了，回傳 -1" },
          typing: true,
        },
      ],
      focus: ["now", "status"],
    },
  ],
};

export default scene;
