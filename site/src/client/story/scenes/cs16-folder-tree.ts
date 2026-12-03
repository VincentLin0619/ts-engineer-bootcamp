// CS 16 §1 「樹：一層一層分下去」: amy's home folder as a tree, the same one
// exercise 3 uses. The tree grows level by level (each arrow means 「裡面有」),
// then the beats name the root, the leaves, a subtree and the height.

import type { ActorSpec, StoryScene } from "../types.ts";

// Centre y of each level of the tree.
const LEVEL = [36, 110, 184, 258] as const;
// Half the height of a pill, plus a little room before an arrow starts.
const GAP = 17;

type Spot = { x: number; y: number };

const AMY: Spot = { x: 255, y: LEVEL[0] };
const DESKTOP: Spot = { x: 154, y: LEVEL[1] };
const DOWNLOADS: Spot = { x: 255, y: LEVEL[1] };
const DOCUMENTS: Spot = { x: 364, y: LEVEL[1] };
const NOTES: Spot = { x: 112, y: LEVEL[2] };
const TODO: Spot = { x: 196, y: LEVEL[2] };
const PHOTO: Spot = { x: 280, y: LEVEL[2] };
const TAXES: Spot = { x: 364, y: LEVEL[2] };
const PDF: Spot = { x: 364, y: LEVEL[3] };

/** A folder or a file, hidden until its beat. */
function item(
  id: string,
  at: Spot,
  w: number,
  name: string,
  file: boolean,
): ActorSpec {
  return {
    id,
    kind: "pill",
    x: at.x,
    y: at.y,
    w,
    tint: file ? "gold" : "iris",
    text: { t: name },
    opacity: 0,
    scale: 0.8,
  };
}

/** An arrow from the bottom of one pill to the top of the next level. */
function inside(id: string, from: Spot, to: Spot): ActorSpec {
  return {
    id,
    kind: "arrow",
    x: from.x,
    y: from.y + GAP,
    dx: to.x - from.x,
    dy: to.y - from.y - 2 * GAP,
    opacity: 0,
  };
}

/** The 「葉」 tag under a leaf. */
function leaf(id: string, at: Spot): ActorSpec {
  return {
    id,
    kind: "label",
    x: at.x,
    y: at.y + 28,
    size: 13,
    text: { t: { text: "葉", tone: "ok" } },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "cs16-folder-tree",
  title: "amy 的資料夾樹",
  alt: "amy 的家目錄長成一棵樹：最上面的 amy 是根，裡面有 Desktop、Downloads、Documents；Desktop 裡有 notes.txt 和 todo.txt，Downloads 裡有 photo.jpg，Documents 裡有 taxes，taxes 裡有 2025.pdf。四個檔案是葉；Documents 連同底下的東西是一棵子樹；最長的路 amy、Documents、taxes、2025.pdf 有 4 個節點，高度是 4。",
  floor: null,
  actors: [
    // Behind everything: the highlight for the subtree.
    {
      id: "subtree",
      kind: "bar",
      x: DOCUMENTS.x,
      y: 183,
      w: 84,
      h: 190,
      opacity: 0,
    },
    inside("to-desktop", AMY, DESKTOP),
    inside("to-downloads", AMY, DOWNLOADS),
    inside("to-documents", AMY, DOCUMENTS),
    inside("to-notes", DESKTOP, NOTES),
    inside("to-todo", DESKTOP, TODO),
    inside("to-photo", DOWNLOADS, PHOTO),
    inside("to-taxes", DOCUMENTS, TAXES),
    inside("to-pdf", TAXES, PDF),
    item("amy", AMY, 56, "amy", false),
    item("desktop", DESKTOP, 64, "Desktop", false),
    item("downloads", DOWNLOADS, 79, "Downloads", false),
    item("documents", DOCUMENTS, 79, "Documents", false),
    item("notes", NOTES, 79, "notes.txt", true),
    item("todo", TODO, 71, "todo.txt", true),
    item("photo", PHOTO, 79, "photo.jpg", true),
    item("taxes", TAXES, 56, "taxes", false),
    item("pdf", PDF, 71, "2025.pdf", true),
    {
      id: "root-tag",
      kind: "label",
      x: AMY.x + 40,
      y: AMY.y + 5,
      anchor: "start",
      text: { t: { text: "根", tone: "active" } },
      opacity: 0,
    },
    {
      // Beside the first arrow, where nothing else is drawn.
      id: "legend",
      kind: "label",
      x: 182,
      y: 70,
      size: 14,
      anchor: "end",
      text: { t: "箭頭：裡面有" },
      opacity: 0,
    },
    leaf("leaf-notes", NOTES),
    leaf("leaf-todo", TODO),
    leaf("leaf-photo", PHOTO),
    leaf("leaf-pdf", PDF),
    {
      id: "height",
      kind: "label",
      x: TAXES.x + 40,
      y: TAXES.y + 5,
      anchor: "start",
      text: { t: { text: "高度 4", tone: "active" } },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "最上面的 amy 是根（root）：一棵樹只有一個根。",
      changes: [
        { actor: "amy", opacity: 1, scale: 1 },
        { actor: "root-tag", opacity: 1 },
      ],
    },
    {
      caption: "amy 裡面有三個資料夾：它們是 amy 的子節點，amy 是父節點。",
      changes: [
        { actor: "legend", opacity: 1 },
        { actor: "to-desktop", opacity: 1 },
        { actor: "to-downloads", opacity: 1, at: "with" },
        { actor: "to-documents", opacity: 1, at: "with" },
        { actor: "desktop", opacity: 1, scale: 1 },
        { actor: "downloads", opacity: 1, scale: 1, at: "with" },
        { actor: "documents", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "資料夾裡又有東西：Desktop 有兩個檔案，Downloads 有一個。",
      changes: [
        { actor: "to-notes", opacity: 1 },
        { actor: "to-todo", opacity: 1, at: "with" },
        { actor: "notes", opacity: 1, scale: 1 },
        { actor: "todo", opacity: 1, scale: 1, at: "with" },
        { actor: "to-photo", opacity: 1 },
        { actor: "photo", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "Documents 裡有資料夾 taxes，taxes 裡有 2025.pdf。",
      changes: [
        { actor: "to-taxes", opacity: 1 },
        { actor: "taxes", opacity: 1, scale: 1 },
        { actor: "to-pdf", opacity: 1 },
        { actor: "pdf", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "沒有子節點的節點是葉（leaf），這裡是每個檔案。",
      changes: [
        { actor: "notes", tone: "ok" },
        { actor: "leaf-notes", opacity: 1, at: "with" },
        { actor: "todo", tone: "ok" },
        { actor: "leaf-todo", opacity: 1, at: "with" },
        { actor: "photo", tone: "ok" },
        { actor: "leaf-photo", opacity: 1, at: "with" },
        { actor: "pdf", tone: "ok" },
        { actor: "leaf-pdf", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "Documents 連同底下的 taxes、2025.pdf，本身也是一棵子樹。",
      changes: [
        { actor: "subtree", opacity: 1, dur: 400 },
        { actor: "documents", pulse: true },
      ],
    },
    {
      caption: "最長的路 amy、Documents、taxes、2025.pdf 有 4 個節點：高度 4。",
      changes: [
        { actor: "subtree", opacity: 0 },
        { actor: "amy", tone: "active" },
        { actor: "to-documents", tone: "active" },
        { actor: "documents", tone: "active" },
        { actor: "to-taxes", tone: "active" },
        { actor: "taxes", tone: "active" },
        { actor: "to-pdf", tone: "active" },
        { actor: "pdf", tone: "active" },
        { actor: "height", opacity: 1 },
      ],
    },
  ],
};

export default scene;
