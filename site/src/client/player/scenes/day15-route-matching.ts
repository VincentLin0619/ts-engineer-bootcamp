import type { Mark, Scene, Slot, TablePanel } from "../types.ts";

// The routes object, drawn as a table. `active` marks the row in use.
const routes = (marks: Partial<Record<0 | 1 | 2, Mark>> = {}): TablePanel => ({
  name: "routes",
  columns: ["路徑", "方法", "交給"],
  rows: [
    {
      key: "get",
      cells: ["/notes/:id", "GET", "第 5 行的函式"],
      mark: marks[0],
    },
    {
      key: "delete",
      cells: ["/notes/:id", "DELETE", "第 14 行的函式"],
      mark: marks[1],
    },
    {
      key: "fallback",
      cells: ["（都不符合）", "任何方法", "fetch()"],
      mark: marks[2],
    },
  ],
});

const request = (method: string, path: string, id?: string): Slot[] => [
  { name: "method", value: `"${method}"` },
  { name: "path", value: `"${path}"` },
  ...(id === undefined
    ? []
    : [{ name: "request.params.id", value: `"${id}"`, type: "string" }]),
];

const scene: Scene = {
  id: "day15-route-matching",
  title: "路由比對：路徑和方法都要對上",
  summary:
    "四個 request 依序進來。路徑與方法都符合才交給那個函式，只要有一個不符合，就落到 fetch() 回 404。",
  code: `const server = Bun.serve({
  port: 0,
  routes: {
    "/notes/:id": {
      GET: (request) => {
        const url = new URL(request.url);
        return Response.json({
          method: request.method,
          path: url.pathname,
          id: request.params.id,
          lang: url.searchParams.get("lang"),
        });
      },
      DELETE: () => new Response(null, { status: 204 }),
    },
  },
  fetch() {
    return Response.json({ error: "找不到這個路徑" }, { status: 404 });
  },
});`,
  steps: [
    {
      line: [3, 4],
      note: "`routes` 是一張表：先看路徑，再看方法，最後交給對應的函式。表外還有一個 `fetch()` 負責「都不符合」的情況。",
      table: routes(),
      vars: [],
    },
    {
      line: 4,
      note: "第一個 request：`GET /notes/7?lang=zh`。路徑 `/notes/7` 符合 `/notes/:id`，`:id` 這個位置的 `7` 放進 `request.params.id`。",
      table: routes({ 0: "compare", 1: "compare" }),
      vars: request("GET", "/notes/7", "7"),
    },
    {
      line: 5,
      note: "方法是 `GET`，交給第 5 行的函式。query string 不參與比對，`?lang=zh` 留給函式自己讀。",
      table: routes({ 0: "active" }),
    },
    {
      line: [6, 11],
      note: '`url.searchParams.get("lang")` 讀出 `"zh"`。沒帶這個參數時會是 `null`。',
      vars: [
        ...request("GET", "/notes/7", "7"),
        { name: "lang", value: '"zh"', mark: "new" },
      ],
    },
    {
      line: 7,
      note: '回傳 200 與 JSON。注意 `id` 是文字 `"7"`：網址裡的東西永遠是文字。',
      table: routes({ 0: "done" }),
      print: [
        "GET /notes/7?lang=zh",
        '  -> 200 {"method":"GET","path":"/notes/7","id":"7","lang":"zh"}',
      ],
    },
    {
      line: 14,
      note: "第二個 request：`DELETE /notes/7`。路徑符合，方法是 `DELETE`，交給第 14 行，回 204，沒有 body。",
      table: routes({ 1: "active" }),
      vars: request("DELETE", "/notes/7", "7"),
      print: ["DELETE /notes/7", "  -> 204 （沒有 body）"],
    },
    {
      line: 4,
      note: "第三個 request：`POST /notes/7`。路徑 `/notes/:id` 符合了。",
      table: routes({ 0: "compare", 1: "compare" }),
      vars: request("POST", "/notes/7", "7"),
      question: {
        prompt: "這個路徑底下只有 `GET` 和 `DELETE`。`POST` 會交給誰？",
        choices: [
          "第 5 行的 `GET` 函式",
          "`fetch()`，回 404",
          "程式出錯停下來",
        ],
        answer: 1,
        explain:
          "路徑和方法都要符合才會交給那個函式。方法對不上，就和路徑對不上一樣，交給 `fetch()`。",
      },
    },
    {
      line: [17, 18],
      note: "方法對不上，落到 `fetch()`，回 404。",
      table: routes({ 0: "dim", 1: "dim", 2: "active" }),
      print: ["POST /notes/7", '  -> 404 {"error":"找不到這個路徑"}'],
    },
    {
      line: [17, 18],
      note: "第四個 request：`GET /notebooks`。沒有任何路徑符合，同樣交給 `fetch()`。",
      table: routes({ 2: "active" }),
      vars: request("GET", "/notebooks"),
      print: ["GET /notebooks", '  -> 404 {"error":"找不到這個路徑"}'],
    },
  ],
};

export default scene;
