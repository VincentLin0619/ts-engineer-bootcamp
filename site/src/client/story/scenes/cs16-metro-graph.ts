// CS 16 §5 「圖：捷運路網」: eight stations around Taipei Main Station, linked
// line by line in the same order as the lesson's diagram. Stations are
// nodes, and two neighbouring stations share an edge. Edges are dotted wires
// with no arrowhead because the metro runs both ways (an undirected graph),
// tinted by line. The last beat walks the cycle back to 台北車站.

import type { ActorSpec, StoryScene, Tint } from "../types.ts";

type Station = { x: number; y: number; r: number };

// Where each station is drawn. Not the real map: a graph only cares about
// who is next to whom.
const ZS: Station = { x: 240, y: 52, r: 24 }; // 中山
const BM: Station = { x: 96, y: 52, r: 24 }; // 北門
const XM: Station = { x: 96, y: 150, r: 24 }; // 西門
const TM: Station = { x: 240, y: 150, r: 30 }; // 台北車站
const SD: Station = { x: 370, y: 150, r: 24 }; // 善導寺
const XNM: Station = { x: 96, y: 262, r: 24 }; // 小南門
const NTU: Station = { x: 330, y: 230, r: 30 }; // 台大醫院
const CKS: Station = { x: 230, y: 290, r: 37 }; // 中正紀念堂

// One tint per line, close to the colours riders know.
const RED: Tint = "love"; // 淡水信義線
const BLUE: Tint = "foam"; // 板南線
const GREEN: Tint = "pine"; // 松山新店線

/** A station, hidden until its line reaches it. */
function station(id: string, at: Station, name: string): ActorSpec {
  return {
    id,
    kind: "node",
    x: at.x,
    y: at.y,
    r: at.r,
    text: { t: name },
    opacity: 0,
    scale: 0.6,
  };
}

/** An edge between two stations, centre to centre; the nodes cover its ends. */
function link(id: string, from: Station, to: Station, tint: Tint): ActorSpec {
  return {
    id,
    kind: "wire",
    x: from.x,
    y: from.y,
    dx: to.x - from.x,
    dy: to.y - from.y,
    tint,
    opacity: 0,
  };
}

/** A line's name beside one of its edges. */
function line(
  id: string,
  x: number,
  y: number,
  name: string,
  anchor: "start" | "middle" | "end",
): ActorSpec {
  return {
    id,
    kind: "label",
    x,
    y,
    size: 13,
    anchor,
    text: { t: name },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "cs16-metro-graph",
  title: "台北車站附近的捷運圖",
  alt: "八個車站是節點，相鄰的兩站之間有一條點狀的邊。淡水信義線連起中山、台北車站、台大醫院、中正紀念堂；板南線連起西門、台北車站、善導寺；松山新店線連起中正紀念堂、小南門、西門、北門、中山。最後標出一個環：台北車站、西門、北門、中山，又回到台北車站。",
  height: 340,
  floor: null,
  actors: [
    // Edges first, so the stations are drawn over their ends.
    link("zs-tm", ZS, TM, RED),
    link("tm-ntu", TM, NTU, RED),
    link("ntu-cks", NTU, CKS, RED),
    // Drawn from 台北車站 so the cycle in the last beat flows one way round.
    link("tm-xm", TM, XM, BLUE),
    link("tm-sd", TM, SD, BLUE),
    link("cks-xnm", CKS, XNM, GREEN),
    link("xnm-xm", XNM, XM, GREEN),
    link("xm-bm", XM, BM, GREEN),
    link("bm-zs", BM, ZS, GREEN),
    station("zs", ZS, "中山"),
    station("tm", TM, "台北車站"),
    station("ntu", NTU, "台大醫院"),
    station("cks", CKS, "中正紀念堂"),
    station("xm", XM, "西門"),
    station("sd", SD, "善導寺"),
    station("xnm", XNM, "小南門"),
    station("bm", BM, "北門"),
    line("red-name", 252, 104, "淡水信義線", "start"),
    line("blue-name", 308, 140, "板南線", "middle"),
    line("green-name", 84, 210, "松山新店線", "end"),
  ],
  beats: [
    {
      caption: "車站是節點，相鄰兩站之間有一條邊：中山和台北車站相鄰。",
      changes: [
        { actor: "zs", opacity: 1, scale: 1 },
        { actor: "tm", opacity: 1, scale: 1, at: "with" },
        { actor: "zs-tm", opacity: 1 },
        { actor: "red-name", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "淡水信義線再往下接台大醫院、中正紀念堂。",
      changes: [
        { actor: "tm-ntu", opacity: 1 },
        { actor: "ntu", opacity: 1, scale: 1 },
        { actor: "ntu-cks", opacity: 1 },
        { actor: "cks", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "板南線：西門、台北車站、善導寺。",
      changes: [
        { actor: "blue-name", opacity: 1 },
        { actor: "tm-xm", opacity: 1, at: "with" },
        { actor: "xm", opacity: 1, scale: 1 },
        { actor: "tm-sd", opacity: 1 },
        { actor: "sd", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "松山新店線從中正紀念堂接小南門，再接西門。",
      changes: [
        { actor: "green-name", opacity: 1 },
        { actor: "cks-xnm", opacity: 1, at: "with" },
        { actor: "xnm", opacity: 1, scale: 1 },
        { actor: "xnm-xm", opacity: 1 },
        { actor: "xm", pulse: true },
      ],
    },
    {
      caption: "再接北門、回到中山。兩個方向都能坐，邊沒有方向：無向圖。",
      changes: [
        { actor: "xm-bm", opacity: 1 },
        { actor: "bm", opacity: 1, scale: 1 },
        { actor: "bm-zs", opacity: 1 },
        { actor: "zs", pulse: true },
      ],
    },
    {
      caption: "這張圖有環：從台北車站經過西門、北門、中山，可以繞回來。",
      changes: [
        { actor: "tm", tone: "active", pulse: true },
        { actor: "tm-xm", tone: "active" },
        { actor: "xm", tone: "active" },
        { actor: "xm-bm", tone: "active" },
        { actor: "bm", tone: "active" },
        { actor: "bm-zs", tone: "active" },
        { actor: "zs", tone: "active" },
        { actor: "zs-tm", tone: "active" },
        { actor: "tm", pulse: true },
      ],
    },
  ],
};

export default scene;
