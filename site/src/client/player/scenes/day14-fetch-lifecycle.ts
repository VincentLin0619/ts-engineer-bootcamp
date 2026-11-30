import type { LanesPanel, Scene, Token } from "../types.ts";

const LANES = ["你的程式（client）", "天氣 API（server）"];

// The message is in lane `token.at`, and that lane is highlighted.
const at = (token: Token): LanesPanel => ({
  lanes: LANES,
  active: token.at,
  token,
});

const URL_TEXT = '"http://localhost:…/weather?city=%E5%8F%B0%E5%8C%97"';
const WEATHER = '{ city: "台北", temperatureC: 26, condition: "多雲" }';

const scene: Scene = {
  id: "day14-fetch-lifecycle",
  title: "fetch 的一生：送出、等待、檢查、讀出",
  summary:
    "帶著 key 的 request 拿回 200 與天氣；沒帶 key 的 request 拿回 401，而 fetch 並沒有 throw。",
  code: `const url = new URL("/weather", api.url);
url.searchParams.set("city", "台北");

const headers = new Headers();
headers.set("Authorization", \`Bearer \${DEMO_KEY}\`);

const response = await fetch(url, { headers });
console.log("狀態碼：", response.status, response.statusText);
console.log("response.ok：", response.ok);

const body: unknown = await response.json();
console.log("body：", body);

const denied = await fetch(url);
console.log("沒帶 key：", denied.status, denied.ok);
console.log("body：", await denied.json());`,
  steps: [
    {
      line: [1, 2],
      note: "先組出網址。`searchParams.set` 把「台北」編碼成網址能用的文字，讀回來時會還原。",
      vars: [{ name: "url", value: URL_TEXT, type: "URL", mark: "new" }],
      lanes: { lanes: LANES, active: 0 },
    },
    {
      line: [4, 5],
      note: "再準備標頭。`Authorization: Bearer <key>` 是這個 API 文件規定的身分證明。",
      vars: [
        { name: "url", value: URL_TEXT, type: "URL" },
        {
          name: "headers",
          value: '"Authorization: Bearer demo-key"',
          type: "Headers",
          mark: "new",
        },
      ],
    },
    {
      line: 7,
      note: "`fetch` 送出 `GET /weather?city=台北`，`await` 讓程式在這裡等，直到 response 回來。",
      lanes: at({ at: 1, label: "GET /weather?city=台北", kind: "request" }),
    },
    {
      line: 7,
      note: "API 確認 key 正確、找到台北，回 `200 OK`。`response` 拿到一個 `Response` 物件。",
      lanes: at({ at: 0, label: "200 OK", kind: "response" }),
      vars: [
        { name: "url", value: URL_TEXT, type: "URL" },
        {
          name: "headers",
          value: '"Authorization: Bearer demo-key"',
          type: "Headers",
        },
        {
          name: "response",
          value: "status 200，ok true",
          type: "Response",
          mark: "new",
        },
      ],
    },
    {
      line: [8, 9],
      note: "`response.ok` 在狀態碼是 200–299 時是 `true`。先看它，才知道要不要讀資料。",
      print: ["狀態碼： 200 OK", "response.ok： true"],
    },
    {
      line: 11,
      note: "`response.json()` 把 body 的 JSON 文字轉回值。外面來的資料，型別先當 `unknown`，檢查過才使用。",
      vars: [
        { name: "url", value: URL_TEXT, type: "URL" },
        {
          name: "headers",
          value: '"Authorization: Bearer demo-key"',
          type: "Headers",
        },
        { name: "response", value: "status 200，ok true", type: "Response" },
        { name: "body", value: WEATHER, type: "unknown", mark: "new" },
      ],
    },
    {
      line: 12,
      note: "印出 body。",
      print: `body： ${WEATHER}`,
    },
    {
      line: 14,
      note: "第二個 request 用同一個網址，但**沒有帶標頭**。",
      lanes: at({ at: 1, label: "GET /weather（沒有 key）", kind: "request" }),
      question: {
        prompt: "API 會回 401。這一行的 `fetch` 會怎樣？",
        choices: [
          "丟出錯誤，程式停在這裡",
          "正常回傳一個 status 是 401 的 Response",
        ],
        answer: 1,
        explain:
          "只要 server 有回應，`fetch` 就算成功。HTTP 的錯誤要自己看 `status` 或 `ok`；只有連不上、逾時這種「沒有回應」才會 throw。",
      },
    },
    {
      line: 14,
      note: "API 回 `401 Unauthorized`。`fetch` 沒有 throw，`denied` 照樣拿到一個 `Response`。",
      lanes: at({ at: 0, label: "401 Unauthorized", kind: "error" }),
      vars: [
        { name: "url", value: URL_TEXT, type: "URL" },
        { name: "response", value: "status 200，ok true", type: "Response" },
        {
          name: "denied",
          value: "status 401，ok false",
          type: "Response",
          mark: "error",
        },
      ],
    },
    {
      line: [15, 16],
      note: "`ok` 是 `false`，body 裡的 `error` 說明了原因。這就是為什麼每次都要檢查狀態碼。",
      print: [
        "沒帶 key： 401 false",
        'body： { error: "缺少 API key：請在 Authorization 標頭帶上 Bearer <key>" }',
      ],
    },
  ],
};

export default scene;
