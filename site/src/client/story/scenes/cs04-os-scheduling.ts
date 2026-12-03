// CS 04, 「作業系統：電腦的經理」: scheduling. The operating system, like a
// restaurant manager, hands the core to the browser for a few milliseconds,
// takes it back when the time is up, then gives it to the music app, then
// to LINE, taking it back each time. Switching that fast makes every app
// look as if it runs at once.

import type { StoryScene } from "../types.ts";

// Where the core waits while the operating system decides.
const HOME = { x: 240, y: 158 } as const;
// Where the core sits while an app has it: on the app's lower edge.
const AT = { browser: 90, music: 240, line: 390, y: 86 } as const;

const scene: StoryScene = {
  id: "cs04-os-scheduling",
  title: "作業系統排班",
  alt: "下面是作業系統，像餐廳經理，頭上是代表核心的標籤，旁邊問「下一個輪到誰？」。上面依序出現瀏覽器、音樂 App、LINE。作業系統把核心交給瀏覽器幾毫秒，時間到收回；再交給音樂 App，時間到收回；再交給 LINE，時間到收回。最後核心很快地在三個 App 之間輪流。",
  actors: [
    {
      id: "os",
      kind: "person",
      x: 240,
      y: 226,
      tint: "iris",
      text: { label: "作業系統" },
    },
    {
      id: "ask",
      kind: "bubble",
      x: 352,
      y: 204,
      w: 130,
      text: { t: "下一個輪到誰？" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "browser",
      kind: "box",
      icon: "globe",
      x: AT.browser,
      y: 60,
      w: 140,
      tint: "foam",
      text: { t: "瀏覽器" },
      opacity: 0,
    },
    {
      id: "music",
      kind: "box",
      icon: "cube",
      x: AT.music,
      y: 60,
      w: 140,
      tint: "foam",
      text: { t: "音樂 App" },
      opacity: 0,
    },
    {
      id: "line",
      kind: "box",
      icon: "cube",
      x: AT.line,
      y: 60,
      w: 140,
      tint: "foam",
      text: { t: "LINE" },
      opacity: 0,
    },
    // Giving the core (a few milliseconds) and taking it back (time's up).
    {
      id: "give-browser",
      kind: "arrow",
      x: 214,
      y: 150,
      dx: -100,
      dy: -46,
      opacity: 0,
    },
    {
      id: "back-browser",
      kind: "arrow",
      x: 114,
      y: 104,
      dx: 100,
      dy: 46,
      opacity: 0,
    },
    {
      id: "give-music",
      kind: "arrow",
      x: 240,
      y: 143,
      dx: 0,
      dy: -40,
      text: { t: "幾毫秒" },
      opacity: 0,
    },
    {
      id: "back-music",
      kind: "arrow",
      x: 240,
      y: 103,
      dx: 0,
      dy: 40,
      text: { t: "時間到" },
      opacity: 0,
    },
    {
      id: "give-line",
      kind: "arrow",
      x: 266,
      y: 150,
      dx: 100,
      dy: -46,
      opacity: 0,
    },
    {
      id: "back-line",
      kind: "arrow",
      x: 366,
      y: 104,
      dx: -100,
      dy: 46,
      opacity: 0,
    },
    // The slanted arrows' labels, placed clear of the lines.
    {
      id: "browser-note",
      kind: "label",
      x: 176,
      y: 112,
      size: 13,
      text: { t: "幾毫秒" },
      opacity: 0,
    },
    {
      id: "line-note",
      kind: "label",
      x: 304,
      y: 112,
      size: 13,
      text: { t: "幾毫秒" },
      opacity: 0,
    },
    {
      id: "core",
      kind: "pill",
      x: HOME.x,
      y: HOME.y,
      w: 52,
      tint: "gold",
      text: { t: "核心" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "作業系統像餐廳經理：自己不做菜，決定下一個輪到誰。",
      changes: [
        { actor: "os", pulse: true },
        { actor: "core", opacity: 1, at: "with" },
        { actor: "ask", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "排班：這幾毫秒，作業系統把核心交給瀏覽器。",
      changes: [
        { actor: "ask", opacity: 0, scale: 0.6 },
        { actor: "browser", opacity: 1, at: "with" },
        { actor: "give-browser", opacity: 1, tone: "active" },
        { actor: "browser-note", opacity: 1, at: "with" },
        { actor: "core", x: AT.browser, y: AT.y, arc: 24, dur: 900 },
        { actor: "browser", tone: "active" },
      ],
    },
    {
      caption: "時間到，作業系統收回核心。",
      changes: [
        { actor: "give-browser", opacity: 0 },
        { actor: "back-browser", opacity: 1, tone: "active", at: "with" },
        { actor: "browser-note", text: { t: "時間到" }, at: "with" },
        { actor: "core", x: HOME.x, y: HOME.y, arc: 24, dur: 900 },
        { actor: "browser", tone: "none", at: "with" },
      ],
    },
    {
      caption: "接著把核心交給音樂 App。",
      changes: [
        { actor: "back-browser", opacity: 0 },
        { actor: "browser-note", opacity: 0, at: "with" },
        { actor: "music", opacity: 1, at: "with" },
        { actor: "give-music", opacity: 1, tone: "active" },
        { actor: "core", y: AT.y, dur: 700 },
        { actor: "music", tone: "active" },
      ],
    },
    {
      caption: "時間到，作業系統一樣把核心收回。",
      changes: [
        { actor: "give-music", opacity: 0 },
        { actor: "back-music", opacity: 1, tone: "active", at: "with" },
        { actor: "core", y: HOME.y, dur: 700 },
        { actor: "music", tone: "none", at: "with" },
      ],
    },
    {
      caption: "再把核心交給 LINE。",
      changes: [
        { actor: "back-music", opacity: 0 },
        { actor: "line", opacity: 1, at: "with" },
        { actor: "give-line", opacity: 1, tone: "active" },
        { actor: "line-note", opacity: 1, at: "with" },
        { actor: "core", x: AT.line, y: AT.y, arc: 24, dur: 900 },
        { actor: "line", tone: "active" },
      ],
    },
    {
      caption: "時間到，作業系統收回核心，再決定下一個輪到誰。",
      changes: [
        { actor: "give-line", opacity: 0 },
        { actor: "back-line", opacity: 1, tone: "active", at: "with" },
        { actor: "line-note", text: { t: "時間到" }, at: "with" },
        { actor: "core", x: HOME.x, y: HOME.y, arc: 24, dur: 900 },
        { actor: "line", tone: "none", at: "with" },
      ],
    },
    {
      caption: "一秒切換上百到上千次，快到你覺得 App 都在同時跑。",
      focus: ["core", "music", "os"],
      changes: [
        { actor: "back-line", opacity: 0 },
        { actor: "line-note", opacity: 0, at: "with" },
        { actor: "core", x: AT.browser, y: AT.y, dur: 260 },
        { actor: "browser", pulse: true, at: "with" },
        { actor: "core", x: AT.music, y: AT.y, dur: 260 },
        { actor: "music", pulse: true, at: "with" },
        { actor: "core", x: AT.line, y: AT.y, dur: 260 },
        { actor: "line", pulse: true, at: "with" },
        { actor: "core", x: HOME.x, y: HOME.y, dur: 260 },
      ],
    },
  ],
};

export default scene;
