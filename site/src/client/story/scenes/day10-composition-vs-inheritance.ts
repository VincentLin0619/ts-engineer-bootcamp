// Day 10, 「繼承會出問題的地方，以及組合」: the two ways to let a Service store
// data, side by side. Left, composition: ComposedTodoService holds any
// TodoRepository in a private field and only offers `add()`. Right,
// inheritance: InheritedTodoService extends InMemoryTodoRepository, is tied
// to that one implementation, and also exposes the inherited `create()`,
// `save()` and `delete()`, so `create()` can get around the rule in `add()`.

import type { StoryScene } from "../types.ts";

const LEFT = 122;
const RIGHT = 358;
// Box widths: the right column's longest name needs the room.
const LEFT_W = 218;
const RIGHT_W = 236;
const SERVICE_Y = 58;
const REPO_Y = 230;

const scene: StoryScene = {
  id: "day10-composition-vs-inheritance",
  title: "組合與繼承，並排比較",
  alt: "左邊是組合：ComposedTodoService 對外只有 add()，用私有欄位持有 TodoRepository，任何一個實作都可以。右邊是繼承：InheritedTodoService extends InMemoryTodoRepository，固定是這一個實作，對外除了 add() 還有繼承來的 create()、save()、delete()，create() 可以繞過 add() 的規則。",
  floor: null,
  actors: [
    {
      id: "comp-head",
      kind: "label",
      x: LEFT,
      y: 18,
      size: 13,
      text: { t: "組合：Service 有一個 Repository" },
      opacity: 0,
    },
    {
      id: "comp-svc",
      kind: "box",
      icon: "gear",
      x: LEFT,
      y: SERVICE_Y,
      w: LEFT_W,
      text: { t: "ComposedTodoService" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "comp-add",
      kind: "pill",
      x: LEFT,
      y: 102,
      w: 56,
      text: { t: "add()" },
      opacity: 0,
    },
    {
      id: "comp-arrow",
      kind: "arrow",
      x: LEFT,
      y: 120,
      dx: 0,
      dy: 84,
      text: { t: "持有（私有欄位）" },
      opacity: 0,
    },
    {
      id: "comp-repo",
      kind: "box",
      icon: "contract",
      x: LEFT,
      y: REPO_Y,
      w: LEFT_W,
      text: { t: "TodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "comp-note",
      kind: "label",
      x: LEFT,
      y: 278,
      size: 14,
      text: { t: "任何一個實作都可以" },
      opacity: 0,
    },
    {
      id: "inh-head",
      kind: "label",
      x: RIGHT,
      y: 18,
      size: 13,
      text: { t: "繼承：Service 是一個 Repository" },
      opacity: 0,
    },
    {
      id: "inh-svc",
      kind: "box",
      icon: "gear",
      x: RIGHT,
      y: SERVICE_Y,
      w: RIGHT_W,
      text: { t: "InheritedTodoService" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "inh-add",
      kind: "pill",
      x: RIGHT,
      y: 102,
      w: 56,
      text: { t: "add()" },
      opacity: 0,
    },
    // The methods that come along with `extends`.
    {
      id: "inh-create",
      kind: "pill",
      x: 285,
      y: 132,
      w: 76,
      text: { t: "create()" },
      opacity: 0,
    },
    {
      id: "inh-save",
      kind: "pill",
      x: RIGHT,
      y: 132,
      w: 62,
      text: { t: "save()" },
      opacity: 0,
    },
    {
      id: "inh-delete",
      kind: "pill",
      x: 435,
      y: 132,
      w: 76,
      text: { t: "delete()" },
      opacity: 0,
    },
    {
      id: "inh-arrow",
      kind: "arrow",
      x: RIGHT,
      y: 150,
      dx: 0,
      dy: 54,
      text: { t: "extends" },
      opacity: 0,
    },
    {
      id: "inh-repo",
      kind: "box",
      icon: "cube",
      x: RIGHT,
      y: REPO_Y,
      w: RIGHT_W,
      text: { t: "InMemoryTodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "inh-note",
      kind: "label",
      x: RIGHT,
      y: 278,
      size: 14,
      text: { t: "固定是這一個實作" },
      opacity: 0,
    },
    {
      id: "bypass",
      kind: "badge",
      glyph: "alert",
      x: 250,
      y: 118,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "組合：`ComposedTodoService` 對外只有 `add()`。",
      changes: [
        { actor: "comp-head", opacity: 1 },
        { actor: "comp-svc", opacity: 1, scale: 1, at: "with" },
        { actor: "comp-add", opacity: 1 },
      ],
    },
    {
      caption: "它把 Repository 放在私有欄位裡持有：任何一個實作都可以。",
      changes: [
        { actor: "comp-arrow", opacity: 1 },
        { actor: "comp-repo", opacity: 1, scale: 1 },
        { actor: "comp-note", opacity: 1 },
      ],
    },
    {
      caption: "繼承：`InheritedTodoService` 是一個 Repository，也有 `add()`。",
      changes: [
        { actor: "inh-head", opacity: 1 },
        { actor: "inh-svc", opacity: 1, scale: 1, at: "with" },
        { actor: "inh-add", opacity: 1 },
      ],
    },
    {
      caption: "`extends` 把它固定在 `InMemoryTodoRepository` 這一個實作上。",
      changes: [
        { actor: "inh-arrow", opacity: 1 },
        { actor: "inh-repo", opacity: 1, scale: 1 },
        { actor: "inh-note", opacity: 1 },
      ],
    },
    {
      caption: "繼承來的 `create()`、`save()`、`delete()` 也全都是公開的。",
      changes: [
        { actor: "inh-create", opacity: 1, tone: "active" },
        { actor: "inh-save", opacity: 1, tone: "active", at: 200 },
        { actor: "inh-delete", opacity: 1, tone: "active", at: 400 },
      ],
    },
    {
      caption:
        "任何人都能用 `create()` 繞過 `add()` 的規則：拿不定主意就選組合。",
      focus: ["inh-create", "bypass"],
      changes: [
        { actor: "inh-save", tone: "none" },
        { actor: "inh-delete", tone: "none", at: "with" },
        { actor: "inh-create", tone: "error", at: "with" },
        { actor: "bypass", opacity: 1, scale: 1 },
        { actor: "comp-add", tone: "ok", at: "with" },
      ],
    },
  ],
};

export default scene;
