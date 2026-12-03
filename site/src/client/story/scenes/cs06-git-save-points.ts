// CS 06, 「git：程式的存檔點」: from an edited file to another computer.
// `git add` picks the changes into the staging area, `git commit` turns
// them into a save point at the end of the history on your own computer,
// `git push` uploads the save points to GitHub, and `git clone` downloads
// the whole repo, history and all, to another computer. The edited file is
// hello.txt, the file made in 「編輯器：寫程式的文書軟體」.

import type { StoryScene } from "../types.ts";

// The save points on your computer, oldest first.
const HISTORY = [52, 92, 132] as const;
// Copies of the same save points on GitHub and on the other computer.
const COPY = [326, 350, 374] as const;

const scene: StoryScene = {
  id: "cs06-git-save-points",
  title: "存檔點怎麼從你的電腦到 GitHub",
  alt: "左邊一欄是自己的電腦：在編輯器裡改好 hello.txt 並存檔，git add 把改動放進準備區，git commit 把它變成一個新的存檔點，接在歷史的最後面。git push 把存檔點上傳到 GitHub，成為雲端上的 repo；git clone 再把整份 repo 連同歷史下載到另一台電腦。",
  height: 340,
  floor: null,
  actors: [
    {
      id: "file",
      kind: "file",
      x: 100,
      y: 50,
      w: 150,
      rows: 1,
      text: { name: "hello.txt" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "file-lines",
      kind: "lines",
      x: 90,
      y: 66,
      w: 110,
      widths: [0.85, 0.55],
      opacity: 0,
    },
    {
      id: "add",
      kind: "arrow",
      x: 100,
      y: 90,
      dx: 0,
      dy: 30,
      text: { t: "git add" },
      opacity: 0,
    },
    {
      id: "staging",
      kind: "card",
      x: 100,
      y: 156,
      w: 172,
      rows: 1,
      text: { tag: "準備區：這次要存的改動" },
    },
    {
      id: "commit",
      kind: "arrow",
      x: 100,
      y: 192,
      dx: 0,
      dy: 30,
      text: { t: "git commit" },
      opacity: 0,
    },
    { id: "c1", kind: "node", x: HISTORY[0], y: 252, r: 15 },
    { id: "c2", kind: "node", x: HISTORY[1], y: 252, r: 15 },
    {
      id: "c3",
      kind: "node",
      x: HISTORY[2],
      y: 252,
      r: 15,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "history",
      kind: "label",
      x: 92,
      y: 292,
      size: 13,
      text: { t: "自己電腦上的歷史" },
    },
    {
      id: "push",
      kind: "arrow",
      x: 156,
      y: 244,
      dx: 128,
      dy: -76,
      opacity: 0,
    },
    // The push arrow is slanted, so its label sits clear of it, below.
    {
      id: "push-cmd",
      kind: "label",
      x: 240,
      y: 232,
      size: 13,
      text: { t: "git push" },
      opacity: 0,
    },
    {
      id: "github",
      kind: "box",
      icon: "globe",
      x: 350,
      y: 150,
      w: 130,
      text: { t: "GitHub" },
    },
    {
      id: "cloud",
      kind: "label",
      x: 350,
      y: 112,
      size: 13,
      text: { t: "雲端上的 repo" },
      opacity: 0,
    },
    ...COPY.map((x, index) => ({
      id: `g${index + 1}`,
      kind: "node" as const,
      x,
      y: 192,
      r: 9,
      opacity: 0,
      scale: 0.6,
    })),
    {
      id: "clone",
      kind: "arrow",
      x: 350,
      y: 206,
      dx: 0,
      dy: 26,
      text: { t: "git clone" },
      opacity: 0,
    },
    {
      id: "other",
      kind: "laptop",
      x: 350,
      y: 266,
      w: 88,
      text: { label: "另一台電腦" },
      opacity: 0,
      scale: 0.94,
    },
    ...COPY.map((x, index) => ({
      id: `o${index + 1}`,
      kind: "node" as const,
      x,
      y: 266,
      r: 9,
      opacity: 0,
      scale: 0.6,
    })),
  ],
  beats: [
    {
      caption: "改檔案：在編輯器裡改好 `hello.txt`，按 ⌘+S 存檔。",
      changes: [
        { actor: "file", opacity: 1, scale: 1 },
        { actor: "file-lines", opacity: 1 },
        { actor: "file", tone: "active" },
      ],
    },
    {
      caption: "`git add`：挑出這次要存的改動，放進準備區。",
      changes: [
        { actor: "add", opacity: 1, tone: "active" },
        { actor: "file", tone: "none", at: "with" },
        {
          actor: "staging",
          text: { r1: { text: "hello.txt 的改動", tone: "active" } },
          typing: true,
        },
        { actor: "add", tone: "none", at: "with" },
      ],
    },
    {
      caption: "`git commit`：建立存檔點，接在自己電腦上的歷史後面。",
      changes: [
        { actor: "commit", opacity: 1, tone: "active" },
        { actor: "staging", text: { r1: "" } },
        { actor: "c3", opacity: 1, scale: 1, tone: "active" },
        { actor: "commit", tone: "none", at: "with" },
      ],
    },
    {
      caption: "`git push`：把存檔點上傳到 GitHub，成為雲端上的 repo。",
      focus: ["push", "github"],
      changes: [
        { actor: "c3", tone: "none" },
        { actor: "push", opacity: 1, tone: "active", at: "with" },
        { actor: "push-cmd", opacity: 1, at: "with" },
        { actor: "github", tone: "active", pulse: true },
        { actor: "cloud", opacity: 1, at: "with" },
        { actor: "g1", opacity: 1, scale: 1 },
        { actor: "g2", opacity: 1, scale: 1, at: 1500 },
        { actor: "g3", opacity: 1, scale: 1, at: 1700 },
        { actor: "push", tone: "none", at: "with" },
      ],
    },
    {
      caption: "`git clone`：另一台電腦把整份 repo 連同歷史下載下來。",
      changes: [
        { actor: "github", tone: "none" },
        { actor: "clone", opacity: 1, tone: "active", at: "with" },
        { actor: "other", opacity: 1, scale: 1 },
        { actor: "o1", opacity: 1, scale: 1 },
        { actor: "o2", opacity: 1, scale: 1, at: 1100 },
        { actor: "o3", opacity: 1, scale: 1, at: 1300 },
        { actor: "clone", tone: "none", at: "with" },
      ],
    },
  ],
};

export default scene;
