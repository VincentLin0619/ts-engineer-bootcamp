// Day 12, 「四個 SQL 動詞與 WHERE」: which SQL each `TodoRepository` method
// runs. One CRUD letter is added per beat; the method and its SQL (the
// lesson's own statements, wrapped to fit) appear under it.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day12-crud-verbs",
  title: "CRUD 對應四個 SQL 動詞",
  alt: "上面依序出現 C 新增、R 讀取、U 更新、D 刪除四格。每一格下面是 TodoRepository 的方法，箭頭指向它執行的 SQL：create() 執行 INSERT，findAll() 與 findById() 執行 SELECT，save() 執行 UPDATE，delete() 執行 DELETE。最後標出 SQL 裡的 ? 是佔位符號。",
  floor: null,
  actors: [
    ...(
      [
        ["c", "C", "新增"],
        ["r", "R", "讀取"],
        ["u", "U", "更新"],
        ["d", "D", "刪除"],
      ] as const
    ).map(([id, letter, verb], index) => ({
      id: `cell-${id}`,
      kind: "cell" as const,
      x: 165 + index * 50,
      y: 32,
      text: { v: letter, i: verb },
      opacity: 0,
    })),
    {
      id: "method",
      kind: "box",
      icon: "fn",
      x: 240,
      y: 110,
      w: 240,
      opacity: 0,
    },
    {
      id: "runs",
      kind: "arrow",
      x: 240,
      y: 138,
      dx: 0,
      dy: 24,
      opacity: 0,
    },
    {
      id: "sql",
      kind: "card",
      x: 240,
      y: 218,
      w: 290,
      rows: 3,
      text: { tag: "SQL" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "C 新增：`create()` 執行 `INSERT`，新增一列。",
      changes: [
        { actor: "cell-c", opacity: 1, tone: "active" },
        { actor: "method", text: { t: "create()" }, at: "with" },
        { actor: "method", opacity: 1 },
        { actor: "runs", opacity: 1, at: "with" },
        { actor: "sql", opacity: 1, scale: 1, at: "with" },
        {
          actor: "sql",
          text: {
            r1: "INSERT INTO todos",
            r2: "(title, done, priority)",
            r3: "VALUES (?, ?, ?)",
          },
          typing: true,
        },
      ],
    },
    {
      caption: "R 讀取：`findAll()`、`findById()` 執行 `SELECT`，讀取列。",
      changes: [
        { actor: "cell-c", tone: "none" },
        { actor: "cell-r", opacity: 1, tone: "active", at: "with" },
        { actor: "method", text: { t: "findAll()、findById()" } },
        {
          actor: "sql",
          text: {
            r1: "SELECT id, title, done, priority",
            r2: "FROM todos WHERE id = ?",
            r3: "",
          },
          typing: true,
        },
      ],
    },
    {
      caption: "U 更新：`save()` 執行 `UPDATE`，修改列。",
      changes: [
        { actor: "cell-r", tone: "none" },
        { actor: "cell-u", opacity: 1, tone: "active", at: "with" },
        { actor: "method", text: { t: "save()" } },
        {
          actor: "sql",
          text: {
            r1: "UPDATE todos SET title = ?,",
            r2: "done = ?, priority = ?",
            r3: "WHERE id = ?",
          },
          typing: true,
        },
      ],
    },
    {
      caption: "D 刪除：`delete()` 執行 `DELETE`，刪除列。",
      changes: [
        { actor: "cell-u", tone: "none" },
        { actor: "cell-d", opacity: 1, tone: "active", at: "with" },
        { actor: "method", text: { t: "delete()" } },
        {
          actor: "sql",
          text: { r1: "DELETE FROM todos", r2: "WHERE id = ?", r3: "" },
          typing: true,
        },
      ],
    },
    {
      caption: "`?` 是佔位符號（placeholder），執行時才把值放進去。",
      changes: [
        { actor: "cell-d", tone: "none" },
        {
          actor: "sql",
          text: { r2: { text: "WHERE id = ?", tone: "active" } },
          at: "with",
        },
        { actor: "sql", pulse: true },
      ],
    },
  ],
};

export default scene;
