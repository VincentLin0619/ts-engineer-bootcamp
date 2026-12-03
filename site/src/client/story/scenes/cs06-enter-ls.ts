// CS 06, 「終端機：用打字和電腦對話」: what happens after you type `ls` and
// press Enter. The shell reads the line and finds the program called ls,
// asks the operating system to run it, the OS starts a new process, ls
// reads the folder and prints the names, ends, and the prompt `%` is back.
// File names differ on every computer, so the output is drawn as grey lines.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "cs06-enter-ls",
  title: "按下 Enter 之後",
  alt: "左邊是你和終端機。你打 ls 按下 Enter；右上的 shell 讀到這一行，找到叫做 ls 的程式，請作業系統執行它；作業系統建立一個新的行程，ls 開始跑，讀取資料夾的內容，把檔名印到終端機上。ls 結束後，提示字元 % 又出現，shell 等你下一句。",
  actors: [
    { id: "you", kind: "person", x: 44, y: 226, text: { label: "你" } },
    { id: "term", kind: "terminal", x: 130, y: 110, w: 200, rows: 4 },
    // The names ls prints: they differ on every computer.
    {
      id: "names",
      kind: "lines",
      x: 100,
      y: 122,
      w: 120,
      widths: [0.6, 0.85, 0.5],
      opacity: 0,
    },
    {
      id: "to-shell",
      kind: "arrow",
      x: 236,
      y: 50,
      dx: 76,
      dy: 0,
      opacity: 0,
    },
    {
      id: "shell",
      kind: "box",
      icon: "user",
      x: 370,
      y: 50,
      w: 108,
      text: { t: "shell" },
      opacity: 0,
    },
    {
      id: "to-os",
      kind: "arrow",
      x: 370,
      y: 78,
      dx: 0,
      dy: 26,
      opacity: 0,
    },
    {
      id: "os",
      kind: "box",
      icon: "gear",
      x: 370,
      y: 130,
      w: 136,
      text: { t: "作業系統" },
      opacity: 0,
    },
    {
      id: "to-proc",
      kind: "arrow",
      x: 370,
      y: 158,
      dx: 0,
      dy: 26,
      opacity: 0,
    },
    {
      id: "proc",
      kind: "box",
      icon: "cube",
      x: 370,
      y: 210,
      w: 112,
      text: { t: "ls 行程" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "folder",
      kind: "box",
      icon: "file",
      x: 200,
      y: 240,
      w: 116,
      text: { t: "資料夾" },
      opacity: 0,
    },
    {
      id: "read",
      kind: "arrow",
      x: 260,
      y: 234,
      dx: 50,
      dy: -18,
      opacity: 0,
    },
    {
      id: "print",
      kind: "arrow",
      x: 312,
      y: 196,
      dx: -76,
      dy: -24,
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "你在終端機打 `ls`，按下 Enter。",
      changes: [
        { actor: "term", text: { l1: "% ls" }, typing: true },
        { actor: "you", pulse: true },
      ],
    },
    {
      caption: "shell 讀到這一行，找到叫做 `ls` 的程式。",
      changes: [
        { actor: "to-shell", opacity: 1, tone: "active" },
        { actor: "shell", opacity: 1 },
        { actor: "shell", tone: "active", pulse: true },
        { actor: "to-shell", tone: "none", at: "with" },
      ],
    },
    {
      caption: "shell 請作業系統執行它：作業系統建立一個新的行程。",
      changes: [
        { actor: "shell", tone: "none" },
        { actor: "to-os", opacity: 1, tone: "active", at: "with" },
        { actor: "os", opacity: 1 },
        { actor: "os", tone: "active", pulse: true },
        { actor: "to-os", tone: "none", at: "with" },
        { actor: "to-proc", opacity: 1 },
        { actor: "proc", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`ls` 開始跑：讀取資料夾的內容。",
      changes: [
        { actor: "os", tone: "none" },
        { actor: "proc", tone: "active", at: "with" },
        { actor: "folder", opacity: 1 },
        { actor: "read", opacity: 1, tone: "active" },
        { actor: "folder", pulse: true, at: "with" },
      ],
    },
    {
      caption: "`ls` 把結果印出來：終端機顯示檔名。",
      changes: [
        { actor: "read", tone: "none" },
        { actor: "print", opacity: 1, tone: "active", at: "with" },
        { actor: "names", opacity: 1 },
        { actor: "print", tone: "none", at: 1200 },
      ],
    },
    {
      caption: "`ls` 結束，shell 等你下一句：提示字元 `%` 又出現。",
      changes: [
        { actor: "proc", opacity: 0, scale: 0.9 },
        { actor: "to-proc", opacity: 0, at: "with" },
        { actor: "read", opacity: 0, at: "with" },
        { actor: "print", opacity: 0, at: "with" },
        { actor: "folder", tone: "dim", at: "with" },
        { actor: "term", text: { l4: "%" } },
        { actor: "you", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
