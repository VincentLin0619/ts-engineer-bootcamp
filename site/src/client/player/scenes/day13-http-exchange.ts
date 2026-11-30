import type { LanesPanel, Scene, Token } from "../types.ts";

const LANES = ["client（fetch）", "網路", "server（Bun.serve）"];

// The message is in lane `token.at`, and that lane is highlighted.
const at = (token: Token): LanesPanel => ({
  lanes: LANES,
  active: token.at,
  token,
});

const scene: Scene = {
  id: "day13-http-exchange",
  title: "一問一答：request 出發，response 回來",
  summary:
    "client 組好方法、標頭與 body，透過網路送給 server；server 讀出 request，回一個 201 的 response。",
  code: `const server = Bun.serve({
  port: 0,
  routes: {
    "/todos": {
      POST: async (request) => {
        const url = new URL(request.url);
        console.log(\`\${request.method} \${url.pathname} HTTP/1.1\`);
        console.log(await request.text());
        return Response.json(
          { id: 1, title: "買牛奶", done: false, priority: "medium" },
          { status: 201 },
        );
      },
    },
  },
});

const response = await fetch(new URL("/todos", server.url), {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "買牛奶" }),
});
console.log(\`HTTP/1.1 \${response.status} \${response.statusText}\`);
console.log(await response.text());`,
  steps: [
    {
      line: 1,
      note: "`Bun.serve` 啟動 server。它啟動之後就一直等，不會主動找任何人。",
      lanes: { lanes: LANES, active: 2 },
    },
    {
      line: [18, 19],
      note: "client 準備一個 request：方法是 `POST`，路徑是 `/todos`，意思是「在待辦事項裡新增一筆」。",
      lanes: at({ at: 0, label: "POST /todos", kind: "request" }),
    },
    {
      line: 20,
      note: "標頭 `Content-Type` 告訴 server：body 是 JSON。",
      lanes: at({
        at: 0,
        label: "Content-Type: application/json",
        kind: "request",
      }),
      question: {
        prompt: "下一行要放進 body。真正送出去的 body 是什麼？",
        choices: ['物件 `{ title: "買牛奶" }`', '文字 `{"title":"買牛奶"}`'],
        answer: 1,
        explain:
          "網路上只能傳文字，所以 `JSON.stringify` 先把物件轉成 JSON 文字。",
      },
    },
    {
      line: 21,
      note: "`JSON.stringify` 把物件轉成文字，放進 body。",
      lanes: at({ at: 0, label: '{"title":"買牛奶"}', kind: "request" }),
    },
    {
      line: 18,
      note: "`fetch` 把方法、路徑、標頭、body 組成一段文字送出，`await` 等待回應。",
      lanes: at({ at: 1, label: "POST /todos", kind: "request" }),
    },
    {
      line: [4, 5],
      note: "server 收到 request，比對路徑 `/todos` 與方法 `POST`，交給這個函式。",
      lanes: at({ at: 2, label: "POST /todos", kind: "request" }),
    },
    {
      line: [6, 7],
      note: "server 照 HTTP 的順序印出第一行：方法、路徑、版本。",
      print: "POST /todos HTTP/1.1",
    },
    {
      line: 8,
      note: "body 到了 server 這邊，還是一段文字。",
      print: '{"title":"買牛奶"}',
    },
    {
      line: [9, 10, 11],
      note: "server 回一個 response：body 是新的那一筆，狀態碼 `201`，代表「成功，而且新增了資料」。",
      lanes: at({ at: 2, label: "201 Created", kind: "response" }),
    },
    {
      line: 18,
      note: "response 透過網路回到 client。",
      lanes: at({ at: 1, label: "201 Created", kind: "response" }),
    },
    {
      line: 18,
      note: "`await` 等到了，`response` 拿到值。一個 request 只會得到一個 response。",
      lanes: at({ at: 0, label: "201 Created", kind: "response" }),
      question: {
        prompt: "下一行會印出 response 的第一行。會是哪一行？",
        choices: [
          "`HTTP/1.1 201 Created`",
          "`POST /todos HTTP/1.1`",
          '`{"id":1,"title":"買牛奶",...}`',
        ],
        answer: 0,
        explain:
          "response 的第一行是版本、狀態碼與說明。方法和路徑只會出現在 request 的第一行。",
      },
    },
    {
      line: 23,
      note: "印出 response 的第一行。",
      print: "HTTP/1.1 201 Created",
    },
    {
      line: 24,
      note: "最後是 body：server 回傳的 JSON 文字。",
      print: '{"id":1,"title":"買牛奶","done":false,"priority":"medium"}',
    },
  ],
};

export default scene;
