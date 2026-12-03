# Day 15 — CRUD（三）：HTTP API

> 第 3 週｜HTTP API｜必修約 60 分鐘，加練可到 3 小時

## 學習目標

完成今天的課程後，你能夠：

- 用 `Bun.serve` 的 `routes` 寫出回應 JSON 的端點，並從 request 讀出路由參數、query string 與 body。
- 把型別是 `unknown` 的 request body 與路由參數檢查過再使用。
- 把 Day 13 設計的 Todo API 端點表寫成 `http-api.ts`，接上同一個 `TodoService`。
- 說出什麼是冪等性，以及 `POST`、`PUT`、`PATCH` 重送一次時各會發生什麼事。
- 說出今天的 API 為什麼一律用 500 回應錯誤，以及這哪裡不對。

## 時間分配

| 區塊 | 內容                 | 時間       |
| ---- | -------------------- | ---------- |
| 必修 | 觀念說明＋圖解       | 20 分鐘    |
| 必修 | 逐步解說（步驟 1–4） | 20 分鐘    |
| 必修 | 練習 01、02          | 20 分鐘    |
| 加練 | 練習 03、延伸挑戰    | 30–90 分鐘 |

## 今天的 Todo 進度

Day 13 寫出了 Todo API 的端點表，Day 14 學會用 `fetch` 呼叫別人的 API。今天換你當 server：新增 `http-api.ts`，把端點表寫成程式，接上同一個 `TodoService`。任何會講 HTTP 的程式（`curl`、瀏覽器、手機 App）都能對待辦事項做 CRUD。`Todo` 與三個 Repository 一行都不用改；`TodoService` 只多了 `get` 與 `reopen` 兩個方法，因為 API 需要「讀取一筆」與「改回未完成」，這兩件事 CLI 從來沒用到。

今天只把「成功的 request」做好。送錯資料、找不到 `id`，目前一律得到 500，Day 16 修正。

## 觀念說明

### 1. 從端點表到程式

Day 13 先寫好約定，今天照著約定實作。端點表的每一列都會變成一個 handler，handler 再呼叫 `TodoService` 的一個方法：

> ▶ 插畫：[端點表一列一列變成 handler，各自呼叫 `TodoService` 的一個方法](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-15/#story-day15-endpoints-to-service)

```mermaid
flowchart LR
  P["POST /todos"] --> C["C：Create<br/>service.add"]
  GA["GET /todos"] --> R["R：Read<br/>service.list／service.get"]
  GO["GET /todos/:id"] --> R
  PA["PATCH /todos/:id"] --> U["U：Update<br/>service.rename／complete／reopen"]
  D["DELETE /todos/:id"] --> X["D：Delete<br/>service.remove"]
```

重點：

- 同一個路徑搭配不同方法，就是不同的動作：`GET /todos/2` 是讀取，`DELETE /todos/2` 是刪除。
- CRUD 你已經用三種方式寫過，今天是第四種說法：

| CRUD | Day 05 的函式  | Day 09 的 Repository  | Day 12 的 SQL | 今天的 HTTP                    |
| ---- | -------------- | --------------------- | ------------- | ------------------------------ |
| C    | `createTodo`   | `create`              | `INSERT`      | `POST /todos`                  |
| R    | `findTodoById` | `findAll`、`findById` | `SELECT`      | `GET /todos`、`GET /todos/:id` |
| U    | `updateTodo`   | `save`                | `UPDATE`      | `PATCH /todos/:id`             |
| D    | `deleteTodo`   | `delete`              | `DELETE`      | `DELETE /todos/:id`            |

### 2. `Bun.serve` 與 `routes`

`Bun.serve` 啟動一個 HTTP server。`routes` 是一個物件：路徑對應到方法，方法對應到處理函式（handler）。handler 收到 request，回傳一個 `Response`。

```text
Bun.serve({
  port: 3000,                        ← 在哪個 port 等待。0 代表「挑一個沒人用的」
  routes: {
    "/todos/:id": {                  ← 路徑。:id 的實際內容在 request.params.id
      GET: async (request) => {      ← 方法 → handler
        return Response.json(data);  ← 回傳 Response，沒指定狀態碼就是 200
      },
    },
  },
  error(error) { ... },              ← handler 丟出錯誤時執行（觀念 5）
});
```

handler 裡常用的工具：

| 寫法                                               | 做什麼                                   |
| -------------------------------------------------- | ---------------------------------------- |
| `Response.json(value, { status: 201 })`            | 把值轉成 JSON 文字當 body，並指定狀態碼  |
| `new Response(null, { status: 204 })`              | 沒有 body 的 response                    |
| `await request.json()`                             | 讀出 body 並解析成值，結果當作 `unknown` |
| `request.params.id`                                | 路由參數，型別永遠是 `string`            |
| `new URL(request.url).searchParams.get("filter")`  | query string 的值，沒有帶就是 `null`     |
| `server.url`、`server.port`、`await server.stop()` | server 的網址、實際的 port、關閉 server  |

`Bun.serve` 的回傳型別寫成 `Bun.Server<undefined>`。角括號的部分先照抄，Day 17 會解釋。

> ▶ 動畫演示：[四個 request 依序進來：路徑與方法都要符合，否則落到 `fetch()`](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-15/#anim-day15-route-matching)

### 3. request body 是 `unknown`：先檢查再使用

TypeScript 只檢查你寫的程式，管不到別人送來的 request。client 可能少給欄位、給錯型別，甚至送來的根本不是 JSON。所以 body 的型別是 `unknown`，要像 Day 11 檢查檔案內容那樣，一個問題一個問題確認：

```ts
export function parseNewTodoBody(body: unknown): NewTodoBody {
  // 1. Is it an object at all?
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("request body 必須是 JSON 物件");
  }
  // 2. Does it have a title, and is the title text?
  if (!("title" in body) || typeof body.title !== "string") {
    throw new ValidationError("title 必須是文字");
  }
  // 3. (not shown) priority is optional, but must be a Priority when present.
  return { title: body.title, priority };
}
```

這個函式只有兩種結局：回傳型別正確的資料，或丟出 `ValidationError`。通過這一關，後面的程式就不必再懷疑資料的形狀。丟出的錯誤今天會變成 500，觀念 5 會說明為什麼，Day 16 再改成正確的狀態碼。網址裡的 `:id` 與 `?filter=` 也是外部輸入，而且一定是文字，分別交給 `parseId` 與 `parseFilter` 檢查並轉換。

### 4. 加上 HTTP 層的分層架構

下圖是今天完成後的架構。箭頭是「誰使用誰」，只會由上往下：

> ▶ 插畫：[由上往下長出今天的分層：兩個入口共用同一個 `TodoService`](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-15/#story-day15-layered-architecture)

```mermaid
flowchart TD
  U["client<br/>curl、fetch、瀏覽器"] -->|"HTTP"| H["http-api.ts<br/>HTTP 入口（今天新增）"]
  CLI["cli.ts<br/>終端機入口"] --> S["TodoService<br/>跨多筆資料的規則"]
  H --> S
  S --> T["Todo<br/>單筆資料的規則"]
  S --> R["TodoRepository<br/>介面：儲存的合約"]
  M["InMemoryTodoRepository"] -.->|"implements"| R
  J["JsonFileTodoRepository"] -.->|"implements"| R
  Q["SqliteTodoRepository"] -.->|"implements"| R
  J --> F[("todos.json")]
  Q --> DB[("todos.sqlite")]
```

重點：

- `cli.ts` 與 `http-api.ts` 是同一個 `TodoService` 的兩個入口。規則只寫一次，兩個入口都遵守。
- HTTP 層只做翻譯：request → 呼叫 Service → response。它不知道資料存在哪裡。
- 新增入口不必動下面任何一層，這是 Day 10 分層的回報。

下圖是一個 `POST /todos` 從進來到回去，依序經過哪些層：

> ▶ 插畫：[一個 `POST /todos` 一層層往下走，再帶著新的 `Todo` 回到 client](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-15/#story-day15-post-through-layers)

```mermaid
sequenceDiagram
  participant C as client
  participant H as http-api.ts
  participant S as TodoService
  participant R as SqliteTodoRepository
  participant D as SQLite
  C->>H: POST /todos，body 是 JSON 文字
  H->>H: parseNewTodoBody 檢查 body
  H->>S: add("買牛奶")
  S->>R: findAll()，檢查標題有沒有重複
  R->>D: SELECT
  D-->>R: 資料列
  R-->>S: Todo[]
  S->>R: create({ title, priority })
  R->>D: INSERT
  D-->>R: 新的 id
  R-->>S: Todo
  S-->>H: Todo
  H-->>C: 201 Created，body 是 todo.toData() 的 JSON
```

重點：

- 實線是呼叫，虛線是回傳。每一層只跟相鄰的一層說話。
- 進來時資料一路從 JSON 文字變成 `unknown`、通過檢查的物件、`Todo` 實例；出去時用 `toData()` 變回純資料，再轉成 JSON 文字。

### 5. 今天的安全網：錯誤一律回 500

handler 丟出錯誤，而 `Bun.serve` 沒有設定 `error` 選項時，Bun 會把它當成沒人接住的錯誤：終端機印出一大段錯誤訊息，程式結束時的結束碼是 1，在 `bun:test` 裡則直接讓那個測試失敗。

所以今天先加一張最簡單的安全網：

```ts
error(error) {
  console.error(`[500] ${error.message}`);
  return new Response("伺服器發生錯誤", { status: 500 });
},
```

- 真正的原因用 `console.error` 留在 server 這邊，給開發者看。
- client 只拿到 500 與一句固定的話。錯誤的細節可能洩漏程式內部的資訊，不應該原封不動交給 client。

這張網的問題是「全部都是 500」。Day 13 學過：500 的意思是「server 自己出錯，client 沒做錯事」。可是標題空白、`id` 寫成 `abc`、`id` 不存在，都是 client 送錯了，client 改了就能成功。回 500 等於告訴對方「不是你的問題，等一下再試」，對方重試幾次都不會成功。Day 16 會把它們分成 400 與 404。

### 6. 冪等性：重送一次會怎樣

網路斷線時，client 不知道 request 有沒有送到。最簡單的處理是再送一次，但這安不安全，要看方法是不是冪等（idempotent）：**同一個 request 送一次和送很多次，server 最後的狀態一樣**。

下圖是同一個 request 因為斷線被送了兩次：

> ▶ 插畫：[同一個 request 送了兩次：`POST` 多做一次，`PUT` 與 `DELETE` 結果不變](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-15/#story-day15-idempotent-retry)

```mermaid
flowchart TD
  A["client 送出 request<br/>沒收到回應就斷線了"] --> B["client 再送一次"]
  B --> C{"方法是？"}
  C -->|"POST /todos"| D["新增了兩筆「買牛奶」<br/>多做了一次"]
  C -->|"PUT /todos/1"| E["第 1 筆被整筆換成同樣的內容兩次<br/>結果和送一次相同"]
  C -->|"DELETE /todos/1"| F["第二次找不到，什麼都沒刪<br/>資料的狀態和送一次相同"]
```

重點：

| 方法     | 冪等？ | 原因                                                                          |
| -------- | ------ | ----------------------------------------------------------------------------- |
| `GET`    | 是     | 只讀不改                                                                      |
| `PUT`    | 是     | 用 body「整筆取代」，取代幾次都是同一個結果                                   |
| `DELETE` | 是     | 刪過的東西再刪一次，資料不會再變。回應可能不同（204 變 404）                  |
| `POST`   | 否     | 每送一次就新增一筆                                                            |
| `PATCH`  | 不保證 | 只改部分欄位。`{ "done": true }` 重送沒事，但「數量加 1」這類修改重送就會多加 |

- `PUT` 與 `PATCH` 都是修改。`PUT` 是「這就是那一筆的完整新內容」，`PATCH` 是「只改這幾個欄位」。Todo API 用 `PATCH`，因為 client 通常只想改一個欄位。
- 冪等看的是 server 的狀態，不是回應。`DELETE` 第二次回 404，但資料沒有多變化，所以仍然是冪等的。
- 只有冪等的 request 可以讓程式自動重送。`POST` 失敗時，要先確認上一次有沒有成功，不能盲目重送。

## 逐步解說

以下每一步對應 `examples/` 裡的一個檔案。請在專案根目錄執行指令。

### 步驟 1：第一個 server

檔案：[`examples/01-first-server.ts`](examples/01-first-server.ts)

```bash
bun run day-15-crud-http-api/examples/01-first-server.ts
```

1. `Bun.serve({ port: 0, routes: { ... } })` 啟動 server。`port: 0` 讓系統挑 port，所以每次印出的 port 都不一樣。
2. `"/hello": () => Response.json(...)` 是最短的 route：路徑直接對應一個 handler，任何方法都由它處理。
3. `await fetch(new URL("/hello", server.url))` 扮演 client 送出 `GET /hello`。同一支程式裡同時有 server 與 client，方便觀察。
4. 印出 response 的三個部分：狀態碼 `200`、標頭 `application/json;charset=utf-8`、body。
5. `/nothing` 沒有對應的 route，Bun 自動回 `404`。
6. `await server.stop()` 關閉 server。少了這一行，程式會一直開著等 request，不會結束。

### 步驟 2：request 的每個部分

檔案：[`examples/02-request-anatomy.ts`](examples/02-request-anatomy.ts)

```bash
bun run day-15-crud-http-api/examples/02-request-anatomy.ts
```

1. `"/notes/:id"` 底下有 `GET`、`PATCH`、`DELETE` 三個 handler，一個方法一個。
2. `GET` 把收到的東西原樣回報。注意輸出裡的 `"id":"7"` 有引號：路由參數是文字，不是數字。
3. 第一次沒帶 query string，`lang` 是 `null`；第二次帶了 `?lang=zh`，`lang` 是 `"zh"`。
4. `PATCH` 用 `await request.json()` 讀出 body，並回報 `Content-Type` 標頭。
5. `DELETE` 回 `204`，輸出顯示「（沒有 body）」。
6. 最後兩個 request 都得到 `404`：`POST /notes/7` 的路徑存在但沒有 `POST` 的 handler，`GET /notebooks` 連路徑都不存在。兩者都落到範例最後的 `fetch()`：沒有任何路徑或方法符合時，Bun 改呼叫它。沒寫 `fetch()` 時，Bun 自己回 404（步驟 1）。
7. `routes` 前後的 `biome-ignore-start`／`biome-ignore-end` 註解見「規範重點」。

### 步驟 3：檢查 `unknown` 的 body

檔案：[`examples/03-validate-body.ts`](examples/03-validate-body.ts)

```bash
bun run day-15-crud-http-api/examples/03-validate-body.ts
```

1. `const body: unknown = JSON.parse(...)`：解析出來的值先標成 `unknown`。
2. 下一行沒檢查就讀 `body.title`，靠 `// @ts-expect-error` 才通過檢查。把那行註解刪掉再執行 `bun check day-15-crud-http-api/examples/03-validate-body.ts`，會看到 `TS18046: 'body' is of type 'unknown'.`。看完記得加回去。
3. 接著三層 `if` 依序問三個問題：是不是物件、有沒有 `title`、`title` 是不是文字。走到最裡面，TypeScript 才允許呼叫 `body.title.toUpperCase()`。
4. 第二部分把七種 body 交給主線的 `parseNewTodoBody`。前兩個通過，後五個各自得到一則 `ValidationError`，訊息指出是哪一個問題沒過。

### 步驟 4：Todo API 的五個端點

檔案：[`examples/04-todo-api-demo.ts`](examples/04-todo-api-demo.ts)、主線 [`examples/todo/http-api.ts`](examples/todo/http-api.ts)

```bash
bun run day-15-crud-http-api/examples/04-todo-api-demo.ts
```

1. 前兩行是組裝：`new TodoService(new InMemoryTodoRepository())`，再交給 `startTodoApi(service, 0)`。
2. 「C：新增」兩個 `POST /todos` 都回 `201`，第二筆指定了 `priority`。
3. 「R：讀取」`GET /todos` 回陣列，`GET /todos/2` 回一筆。
4. 「U：修改」`PATCH` 的 body 只放要改的欄位。之後 `GET /todos?filter=open` 只剩還沒完成的那一筆。
5. 「D：刪除」`DELETE /todos/2` 回 `204`。
6. 「錯誤的 request」有六種情況，每一種都得到 `500 伺服器發生錯誤`。每個 500 的上一行是 server 用 `console.error` 印出的 `[500] ...`，那才是真正的原因：`找不到 id 為 2 的待辦事項`、`標題不可以是空白`、`title 必須是文字`、`done 必須是 true 或 false`、`id 必須是正整數`、`找不到 id 為 99 的待辦事項`。client 看不到這些原因，這就是 Day 16 要解決的事。
7. 打開 `http-api.ts` 看 `startTodoApi`：每個 handler 都只有三件事，檢查輸入、呼叫 `service`、回傳 `Response`。

主線的測試 [`examples/todo/http-api.test.ts`](examples/todo/http-api.test.ts) 用 `fetch` 對真的 server 送出 request。今天的測試只檢查成功的情況，以及「錯誤目前是 500」這件事。執行 `bun test day-15-crud-http-api/examples/todo` 看看。輸出裡會夾著幾行 `[500] ...`，那是安全網的 `console.error` 印出的原因，不是測試失敗；最後的 `0 fail` 才是結果。

## 規範重點

- **外部輸入一律先當 `unknown`**：body、路由參數、query string 都要檢查過才使用。檢查寫成 `parseXxx` 函式，回傳有型別的資料，不合格就丟錯誤。不要用 `as` 假裝資料是對的。
- **HTTP 層只做翻譯，不寫規則**。「標題不能重複」屬於 `TodoService`，寫在 handler 裡的話，CLI 就不受這條規則約束了。
- **回傳純資料，不回傳類別實例**。`Todo` 的標題、完成狀態、優先度都在 `#` 私有欄位裡，直接轉成 JSON 只會剩下 `{"id":1}`，所以一律 `todo.toData()`。
- **錯誤的細節留在 server**。`console.error` 給開發者看，client 只拿到固定的一句話。
- **規則的例外要寫明原因，範圍越小越好**。HTTP 方法名稱是大寫，和 Biome 的 camelCase 規則衝突，所以用 `// biome-ignore-start`／`// biome-ignore-end` 只包住 `routes`，冒號後面寫理由。
- **測試用 `port: 0`，測完一定 `stop()`**。寫死 port 的測試會在 port 被佔用時失敗。

## 常見錯誤

| 錯誤訊息或現象                                              | 原因                                          | 修法                                                      |
| ----------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------- |
| 終端機印出一大段 `error: ...`，結束碼是 1                   | handler 丟出錯誤，但 `Bun.serve` 沒有 `error` | 加上 `error` 選項當安全網                                 |
| 測試顯示 `(fail)`，訊息是 handler 丟出的錯誤                | 同上，`bun:test` 把沒接住的錯誤算成失敗       | 同上                                                      |
| `TS18046: 'body' is of type 'unknown'.`                     | 還沒檢查就使用 body                           | 先確認是物件、有屬性、型別正確                            |
| `TS2339: Property 'title' does not exist on type 'object'.` | 只確認了是物件，還沒用 `in` 確認有這個屬性    | 加上 `"title" in body`                                    |
| response 的 body 只有 `{"id":1}`                            | 把 `Todo` 實例直接交給 `Response.json`        | 改成 `Response.json(todo.toData())`                       |
| 程式執行完不會結束                                          | server 還開著                                 | 範例與測試的最後要 `await server.stop()`                  |
| Biome：`This object property name should be in camelCase.`  | `GET`、`POST` 這些屬性名稱是大寫              | 用 `biome-ignore-start`／`biome-ignore-end` 包住 `routes` |

## 練習

練習檔在 `exercises/`。每個檔案裡標著 `TODO` 的地方就是你要改的地方。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test day-15
```

| 練習                                               | 內容                                     | 類型 |
| -------------------------------------------------- | ---------------------------------------- | ---- |
| [`01-parse-input.ts`](exercises/01-parse-input.ts) | 檢查 `unknown` 的 body 與路由參數        | 必修 |
| [`02-notes-api.ts`](exercises/02-notes-api.ts)     | 用 `Bun.serve` 寫一個筆記 API 的四個端點 | 必修 |
| [`03-idempotency.ts`](exercises/03-idempotency.ts) | 判斷方法是否冪等、失敗時能不能安全重送   | 加練 |

還沒作答時，`examples/todo/` 的主線測試會通過，三個練習的測試會失敗，這是正常的。卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-parse-input.ts`（必修）

request 的 body 與路徑裡的 `:id` 都是 client 寫的，TypeScript 檢查不到，要由你的程式來檢查。`InvalidBodyError` 已經寫好，不要改。

- **`parseNewNote(body)`**：檢查型別是 `unknown` 的 body，回傳有 `text` 與 `pinned` 的 `NewNote`。依下面的順序檢查：
  1. `body` 必須是物件，而且不是 `null`，否則丟出 `new InvalidBodyError("body 必須是 JSON 物件")`。
  2. `body.text` 必須是文字，否則丟出 `new InvalidBodyError("text 必須是文字")`。
  3. `body.pinned` 可以不給，沒給時用 `false`。有給時必須是 `boolean`，否則丟出 `new InvalidBodyError("pinned 必須是 true 或 false")`。
- **`parseNoteId(text)`**：把路徑裡的 `:id` 轉成數字並回傳，它送進來時一定是文字。只有 1 以上的整數才是合法的 id，其他情況丟出 `new InvalidBodyError("id 必須是正整數")`。檔案提示先用 `Number()` 轉換，再用 `Number.isInteger` 檢查。

### 練習 2：`02-notes-api.ts`（必修）

用 `Bun.serve` 與它的 `routes` 寫一個小型的筆記 API，筆記放在記憶體的陣列裡。今天只測成功的 request。

- **`startNotesApi(port)`**：在指定的 port 啟動 server 並回傳它，也就是回傳 `Bun.serve({ port, routes: { ... }, error() { ... } })`。測試會傳 port `0`，測完自己把 server 停掉。`notes` 與 `nextId` 已經宣告在函式裡，所以每次呼叫 `startNotesApi` 都從空的資料開始。
- **`POST /notes`**：body 是 `{ "text": string }`，成功回 201 與新增的那筆筆記，例如 `{ "id": 1, "text": "記得帶傘" }`。第一筆筆記的 `id` 是 1，下一筆是 2，依此類推。
- **`GET /notes`**：成功回 200，內容是所有筆記組成的陣列。
- **`GET /notes/:id`**：成功回 200 與那一筆筆記。
- **`DELETE /notes/:id`**：刪掉那一筆筆記，成功回 204，沒有 body。
- **`error` 選項**：body 或 id 不對時，直接丟出 `Error` 就好。加上和 `examples/todo/http-api.ts` 一樣的安全網，也就是回 500 的 `error` 選項，丟出的錯誤才不會讓 server 當掉；Day 16 會把這些錯誤改成 400 與 404。
- **`biome-ignore` 註解**：Biome 要求屬性名稱用 camelCase，但 HTTP 方法是大寫。把你的 `routes` 夾在檔案開頭註解裡列出的 `// biome-ignore-start ...` 與 `// biome-ignore-end ...` 這兩行中間，整行照抄。

### 練習 3：`03-idempotency.ts`（加練）

練冪等的方法與安全的重送。同一個 request 送兩次和送一次，server 最後的狀態一樣，這個方法就是冪等的；網路斷掉時 client 無法知道 request 有沒有送到，所以只有冪等的 request 可以自動重送。

- **`isIdempotent(method)`**：回傳這個 HTTP 方法是不是冪等的。`GET`、`PUT`、`DELETE` 是，見課文的表格；`POST` 與 `PATCH` 不保證是，沒看過的方法也不是，都回傳 `false`。
- **`canRetrySafely(method, outcome)`**：回傳 client 可不可以自己把同一個 request 再送一次。兩個條件都成立才回傳 `true`：方法是冪等的（用 `isIdempotent`），而且這次的失敗有可能自己好起來，也就是 `outcome` 是 `"network-error"`、429 或任何 5xx。429 以外的 4xx 是 client 自己的錯，再送一次答案也一樣；成功則不需要重送。

### 延伸挑戰（加練）

1. 幫 Todo API 加上 `PUT /todos/:id`：body 必須同時有 `title`、`done`、`priority`，把那一筆整筆換掉。在 `examples/todo/http-api.test.ts` 加一個測試：用 `fetch` 送兩次一樣的 `PUT`，確認結果和送一次相同。
2. `PATCH /todos/1` 同時送 `title` 與 `done` 時，handler 會依序呼叫兩個 Service 方法。如果第二個失敗，第一個已經存進去了。想一想這個問題該在哪一層解決。
3. 把 `04-todo-api-demo.ts` 的 `InMemoryTodoRepository` 換成 `JsonFileTodoRepository`（檔案放在 `.data/`），確認 HTTP 層一行都不用改。

## 自我檢查清單

- [ ] 我能把 Todo 的五個端點對應到 `TodoService` 的方法。
- [ ] 我能用 `Bun.serve` 的 `routes` 寫出一個回傳 JSON 的端點，並讀出路由參數、query string 與 body。
- [ ] 我能解釋為什麼 request body 與路由參數要先檢查，並寫出檢查它們的函式。
- [ ] 我能說出沒有 `error` 選項時，handler 丟出的錯誤會造成什麼結果。
- [ ] 我能說出為什麼「標題空白」不應該回 500。
- [ ] 我能說出 `POST`、`PUT`、`PATCH`、`DELETE` 哪些是冪等的，以及 `PUT` 與 `PATCH` 的差別。
- [ ] `bun test day-15` 全部通過。

## 下一課

[Day 16 — 可靠的 API：驗證、錯誤與測試](../day-16-reliable-api/README.md)：今天的 API 在 request 正確時都能運作，送錯資料卻一律得到 500。明天把錯誤分類，讓 client 從狀態碼就知道該改什麼，並用測試證明每一種錯誤都回對了。
