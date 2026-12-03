// CS 08, 「遞迴的代價：重複算同一件事」: every call made to work out fib(4)
// straight from the definition. The tree grows one call's two branches at
// a time, then the repeats light up: fib(2) twice, fib(1) three times,
// 9 calls in all.

import type { ActorSpec, StoryScene } from "../types.ts";

// Node radius: wide enough that 「fib(4)」 clears the circle.
const R = 32;

type Call = { id: string; t: string; x: number; y: number };

const CALLS: Call[] = [
  { id: "f4", t: "fib(4)", x: 250, y: 40 },
  { id: "f3", t: "fib(3)", x: 150, y: 120 },
  { id: "f2a", t: "fib(2)", x: 350, y: 120 },
  { id: "f2b", t: "fib(2)", x: 90, y: 200 },
  { id: "f1a", t: "fib(1)", x: 210, y: 200 },
  { id: "f1b", t: "fib(1)", x: 300, y: 200 },
  { id: "f0a", t: "fib(0)", x: 410, y: 200 },
  { id: "f1c", t: "fib(1)", x: 44, y: 280 },
  { id: "f0b", t: "fib(0)", x: 136, y: 280 },
];

// 「要先算」: each call and the two calls it needs first.
const EDGES: [string, string][] = [
  ["f4", "f3"],
  ["f4", "f2a"],
  ["f3", "f2b"],
  ["f3", "f1a"],
  ["f2a", "f1b"],
  ["f2a", "f0a"],
  ["f2b", "f1c"],
  ["f2b", "f0b"],
];

function callAt(id: string): Call {
  const call = CALLS.find((each) => each.id === id);
  if (!call) throw new Error(`no call ${id}`);
  return call;
}

/** An arrow from the edge of one node to the edge of the other. */
function edge([from, to]: [string, string]): ActorSpec {
  const a = callAt(from);
  const b = callAt(to);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / length;
  const uy = (b.y - a.y) / length;
  const gap = R + 2;
  return {
    id: `${from}-${to}`,
    kind: "arrow",
    x: Math.round(a.x + ux * gap),
    y: Math.round(a.y + uy * gap),
    dx: Math.round((length - 2 * gap) * ux),
    dy: Math.round((length - 2 * gap) * uy),
    opacity: 0,
  };
}

const nodes: ActorSpec[] = CALLS.map((call) => ({
  id: call.id,
  kind: "node",
  x: call.x,
  y: call.y,
  r: R,
  tint: "pine",
  text: { t: call.t },
  opacity: 0,
  scale: 0.94,
}));

const show = (id: string) => ({ actor: id, opacity: 1, scale: 1 });
const arrow = (from: string, to: string) => ({
  actor: `${from}-${to}`,
  opacity: 1,
});

const scene: StoryScene = {
  id: "cs08-fib-calls",
  title: "算 fib(4) 的所有呼叫",
  alt: "一棵呼叫樹：fib(4) 要先算 fib(3) 和 fib(2)；fib(3) 要先算 fib(2) 和 fib(1)；兩個 fib(2) 都要先算 fib(1) 和 fib(0)。fib(2) 被算了兩次，fib(1) 被算了三次，總共 9 次呼叫。",
  height: 320,
  floor: null,
  actors: [
    ...EDGES.map(edge),
    ...nodes,
    {
      id: "total",
      kind: "label",
      x: 56,
      y: 120,
      size: 15,
      text: { t: "總共 9 次呼叫" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "照定義寫，`fib(4)` 要先算 `fib(3)` 和 `fib(2)`：一個呼叫分出兩個。",
      changes: [
        show("f4"),
        arrow("f4", "f3"),
        show("f3"),
        arrow("f4", "f2a"),
        show("f2a"),
      ],
    },
    {
      caption: "`fib(3)` 也一樣，要先算 `fib(2)` 和 `fib(1)`。",
      changes: [
        arrow("f3", "f2b"),
        show("f2b"),
        arrow("f3", "f1a"),
        show("f1a"),
      ],
    },
    {
      caption: "右邊的 `fib(2)` 要先算 `fib(1)` 和 `fib(0)`。",
      changes: [
        arrow("f2a", "f1b"),
        show("f1b"),
        arrow("f2a", "f0a"),
        show("f0a"),
      ],
    },
    {
      caption: "左下的 `fib(2)` 又要再算一次 `fib(1)` 和 `fib(0)`。",
      changes: [
        arrow("f2b", "f1c"),
        show("f1c"),
        arrow("f2b", "f0b"),
        show("f0b"),
      ],
    },
    {
      caption: "整棵樹裡，`fib(2)` 被算了兩次。",
      changes: [
        { actor: "f2a", tone: "active" },
        { actor: "f2b", tone: "active", at: "with" },
        { actor: "f2a", pulse: true },
        { actor: "f2b", pulse: true, at: "with" },
      ],
    },
    {
      caption: "`fib(1)` 被算了三次。算第 4 個數，總共要呼叫 9 次。",
      focus: ["f1a", "f1b", "f1c", "total"],
      changes: [
        { actor: "f2a", tone: "none" },
        { actor: "f2b", tone: "none", at: "with" },
        { actor: "f1a", tone: "active", at: "with" },
        { actor: "f1b", tone: "active", at: "with" },
        { actor: "f1c", tone: "active", at: "with" },
        { actor: "total", opacity: 1 },
      ],
    },
  ],
};

export default scene;
