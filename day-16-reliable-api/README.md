# Day 16 — 可靠的 API：驗證、錯誤與測試

> 第 3 週｜HTTP API｜必修約 60 分鐘，加練可到 3 小時

## 學習目標

完成今天的課程後，你能夠：

- 依「誰該修正」把錯誤分成 4xx 與 5xx，並說出 400、404、500 各自什麼時候用。
- 把錯誤對應到狀態碼的規則集中寫在一個函式，並讓每個錯誤回應都是同一個格式。
- 把格式錯誤的 JSON 當成 client 的錯，回 400 而不是 500。
- 用 `port: 0` 搭配 `fetch` 寫 API 測試，並用「故意寫壞的 server」證明測試真的抓得到錯。
- 啟動真的 server，用 `curl -i` 做完一輪 CRUD 與錯誤情況。

## 時間分配

| 區塊 | 內容                 | 時間        |
| ---- | -------------------- | ----------- |
| 必修 | 觀念說明＋圖解       | 20 分鐘     |
| 必修 | 逐步解說（步驟 1–3） | 20 分鐘     |
| 必修 | 練習 01、02          | 20 分鐘     |
| 加練 | 練習 03、延伸挑戰    | 30–120 分鐘 |

## 今天的 Todo 進度

昨天的 `http-api.ts` 在 request 正確時都能運作，送錯資料卻一律得到 `500 伺服器發生錯誤`，client 不知道是誰的錯、該改什麼。今天把安全網換成 `toErrorResponse`：`ValidationError` 與格式錯誤的 JSON 回 400，`TodoNotFoundError` 與不存在的路徑回 404，其他錯誤才回 500，而且每個錯誤回應都是 `{ "error": string }`。`http-api.test.ts` 也補上每一種錯誤的測試。`Todo`、`TodoService` 與三個 Repository 一行都不用改。

## 觀念說明

### 1. 錯誤要說清楚「誰該修正」

Day 13 學過狀態碼的第一位數字：`4` 是 client 的問題，`5` 是 server 的問題。這個分類決定了 client 收到錯誤之後該做什麼：

| 狀態碼 | 意思               | client 該做什麼                |
| ------ | ------------------ | ------------------------------ |
| 400    | 送來的資料不合規則 | 讀 `error` 訊息，改好資料再送  |
| 404    | 要找的東西不存在   | 確認網址或 `id`，重送也不會變  |
| 500    | server 自己出錯    | 不是 client 的錯，可以稍後再試 |

昨天的安全網把每個錯誤都回成 500，等於對 client 說「不是你的錯，等一下再試」。標題空白的 request 重送一百次，結果都一樣。所以錯誤要依種類回對的狀態碼。

### 2. 把錯誤對應到狀態碼

Day 10 把錯誤分成 `ValidationError` 與 `TodoNotFoundError` 兩個類別，今天這個分類直接對應到狀態碼。下圖是 handler 丟出錯誤之後的流程：

> ▶ 插畫：[handler 丟出的錯誤，怎麼變成 400、404 或 500](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-16/#story-day16-error-mapping)

```mermaid
flowchart TD
  A["handler 執行到一半丟出錯誤"] --> B["Bun.serve 的 error(error)<br/>交給 toErrorResponse"]
  B --> C{"error instanceof<br/>ValidationError？"}
  C -->|"是"| D["400 Bad Request<br/>訊息：錯誤的 message"]
  C -->|"否"| E{"error instanceof<br/>TodoNotFoundError？"}
  E -->|"是"| F["404 Not Found<br/>訊息：錯誤的 message"]
  E -->|"否"| G["500 Internal Server Error<br/>訊息：固定的一句話"]
  D --> H["response 的 body<br/>{ &quot;error&quot;: 訊息 }"]
  F --> H
  G --> H
```

重點：

- 「哪種錯誤變成哪個狀態碼」只寫在 `toErrorResponse` 一個地方，handler 裡不需要 `try`／`catch`。
- 錯誤不管是哪一層丟的（body 檢查、`Todo`、`TodoService`），都走同一條路。
- 沒預料到的錯誤一律回 500，細節用 `console.error` 留在 server 這邊，不回傳給 client。
- 錯誤的 response 格式固定是 `{ "error": string }`，client 只要學一種讀法。

### 3. 格式錯誤的 JSON 也是 client 的錯

`request.json()` 讀到不是 JSON 的文字時，會丟出 `SyntaxError`。這不是 `ValidationError`，所以會落到 500。今天在讀 body 的地方接住它，換成 `ValidationError`：

```ts
async function readJsonBody(request: Request): Promise<unknown> {
  try {
    const body: unknown = await request.json();
    return body;
  } catch {
    // `catch` without `(error)`: the error object itself is not needed here.
    throw new ValidationError("request body 必須是合法的 JSON");
  }
}
```

- `catch` 後面不寫 `(error)`，因為用不到原本的錯誤物件。
- 只有「讀 body」這一步需要 `try`／`catch`。其他地方丟出的錯誤一律往上傳，交給 `toErrorResponse`。

同樣的道理，沒有任何路徑符合時，`fetch()` 也改用同一個格式回 404：`{ "error": "找不到這個路徑" }`。

### 4. 一個錯誤從丟出到變成 404

下圖是 `GET /todos/99` 的來回。Repository 找不到那一筆，錯誤在 `TodoService` 丟出，一路往上傳，最後在 `error` 選項變成 404：

> ▶ 插畫：[`GET /todos/99` 一路往下找，再帶著 404 回到 client](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-16/#story-day16-not-found-trip)

```mermaid
sequenceDiagram
  participant C as client
  participant H as http-api.ts
  participant S as TodoService
  participant R as SqliteTodoRepository
  C->>H: GET /todos/99
  H->>H: parseId 把文字 99 轉成數字
  H->>S: get(99)
  S->>R: findById(99)
  R-->>S: undefined
  S-->>H: throw TodoNotFoundError
  H->>H: error(error) 交給 toErrorResponse
  H-->>C: 404，body 是 error 訊息
```

重點：

- handler 裡沒有任何 `try`／`catch`。錯誤從哪一層丟出都一樣，最後都由 `toErrorResponse` 決定狀態碼。
- `TodoService` 不知道 HTTP 的存在，它只丟出 `TodoNotFoundError`。「找不到」要變成 404，是 HTTP 層的翻譯。CLI 遇到同一個錯誤，則是印出一行訊息。

> ▶ 動畫演示：[`POST /todos` 一路到 SQLite 再帶著 201 回來，`GET /todos/99` 怎麼變成 404](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-16/#anim-day16-http-request)

### 5. 測試與手動操作：`fetch` 與 `curl`

`fetch` 是程式裡的 client。`await fetch(網址, { method, headers, body })` 送出 request，等到的是 response：`response.status` 是狀態碼，`await response.json()` 讀出 body（一樣先當 `unknown`）。

測試時用 `port: 0` 啟動 server，由系統挑一個空的 port，就不會和別的程式搶同一個 port。每個測試前啟動、測試後 `server.stop()`，不留下任何還在執行的 server。

`curl` 是終端機裡的 client，用來手動試 API：

| 選項            | 意思                       |
| --------------- | -------------------------- |
| `-X POST`       | 指定方法，不寫就是 `GET`   |
| `-H "名稱: 值"` | 加一個標頭                 |
| `-d '...'`      | request 的 body            |
| `-i`            | 連同狀態碼與標頭一起印出來 |

### 6. 測試在檢查什麼：用壞掉的 server 證明

測試的工作是「程式壞掉時要失敗」。一個不管程式對錯都會通過的測試，比沒有測試更糟，因為它讓你以為沒問題。

確認測試有效的方法：故意把程式改壞，看測試會不會失敗。

> ▶ 插畫：[同一個檢查，對正確的 server 通過、對寫壞的 server 失敗](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-16/#story-day16-broken-server-check)

```mermaid
flowchart LR
  T["檢查：找不到的筆記<br/>要回 404"] --> G["正確的 server<br/>回 404"]
  T --> B["故意寫壞的 server<br/>回 500"]
  G --> P["檢查通過"]
  B --> F["檢查失敗<br/>證明它抓得到錯"]
```

重點：

- 練習 02 就是這樣檢查你的答案：你寫的每個檢查，對正確的 server 要通過，對故意寫壞的 server 要失敗。
- 檢查要看狀態碼，也要看 body 的形狀。只看其中一個，另一個壞掉時就抓不到。
- 自己寫測試時也可以這樣做：測試通過後，把程式裡的 `404` 暫時改成 `500`，確認測試變紅，再改回來。

## 逐步解說

以下每一步對應 `examples/` 裡的一個檔案。請在專案根目錄執行指令。

### 步驟 1：錯誤變成對的狀態碼

檔案：[`examples/01-error-mapping.ts`](examples/01-error-mapping.ts)、主線 [`examples/todo/http-api.ts`](examples/todo/http-api.ts)

```bash
bun run day-16-reliable-api/examples/01-error-mapping.ts
```

1. 先新增一筆「買牛奶」，後面的錯誤情況要用到它。
2. 「400」這一段的六個 request，昨天全都是 500。今天每一個都回 400，`error` 訊息指出是哪一條規則沒過：標題空白是 `Todo` 的規則，沒有 `title` 是 `parseNewTodoBody`，重複的標題是 `TodoService` 的規則，`{ title: 買牛奶` 是 `readJsonBody`，`done` 是 `"yes"` 是 `parseTodoChangesBody`，`/todos/abc` 是 `parseId`。
3. 「404」這一段：`/todos/99` 是 `TodoService` 丟的 `TodoNotFoundError`，`/nothing-here` 沒有對應的路徑，落到 `fetch()`。
4. 打開 `http-api.ts`，找到 `toErrorResponse` 與 `Bun.serve` 的 `error` 選項。和 Day 15 比較，handler 一行都沒改。新增的是 `errorResponse`、`toErrorResponse` 與沒有路徑符合時的 `fetch()`，改的是 `error` 選項與 `readJsonBody`。

### 步驟 2：啟動真的 server，用 `curl` 操作

檔案：[`examples/02-todo-server.ts`](examples/02-todo-server.ts)

這個範例和其他的不同：它**不會自己結束**，因為 server 的工作就是一直等 request。

1. 在終端機啟動 server。看到下面兩行就代表它在等了：

   ```bash
   bun run day-16-reliable-api/examples/02-todo-server.ts
   ```

   ```text
   Todo API 已啟動：http://localhost:3000/todos
   按 Ctrl+C 關閉伺服器
   ```

2. **另外開一個終端機視窗**，在專案根目錄用 `curl` 當 client：

   ```bash
   # C: create
   curl -i -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"買牛奶"}'
   # R: read
   curl http://localhost:3000/todos
   curl "http://localhost:3000/todos?filter=open"
   # U: update
   curl -X PATCH http://localhost:3000/todos/1 -H "Content-Type: application/json" -d '{"done":true}'
   # D: delete
   curl -i -X DELETE http://localhost:3000/todos/1
   # Errors: an id that does not exist, a blank title
   curl -i http://localhost:3000/todos/99
   curl -i -X POST http://localhost:3000/todos -H "Content-Type: application/json" -d '{"title":"  "}'
   ```

   第一個指令加了 `-i`，會先印出 `HTTP/1.1 201 Created` 與標頭，空一行後才是 body，和 Day 13 學過的 response 結構一樣。

3. 回到第一個終端機，按 **Ctrl+C** 關閉 server。再執行一次 `curl http://localhost:3000/todos`，會得到 `curl: (7) Failed to connect`，因為沒有人在那個 port 等了。
4. 這個 server 用的是 `SqliteTodoRepository`，資料存在 `day-16-reliable-api/.data/todos.sqlite`。重新啟動 server，資料還在。想從頭來就刪掉那個檔案。
5. `examples/todo/cli.ts` 開的是同一個資料庫檔案。用 `curl` 新增一筆之後執行下面的指令，會在 CLI 看到它，這就是「兩個入口、同一個 Service」：

   ```bash
   printf 'list\nquit\n' | bun run day-16-reliable-api/examples/todo/cli.ts
   ```

### 步驟 3：用測試操作 API

檔案：[`examples/todo/http-api.test.ts`](examples/todo/http-api.test.ts)

```bash
bun test day-16-reliable-api/examples/todo
```

1. `beforeEach` 與 `afterEach` 是 `bun:test` 提供的函式：每個測試開始前、結束後各執行一次。
2. `beforeEach` 用 `startTodoApi(service, 0)` 啟動全新的 server，搭配空的 `InMemoryTodoRepository`，測試之間互不影響。`afterEach` 呼叫 `server.stop(true)`，測完不留下任何 server。
3. 每個測試都是「用 `fetch` 送 request → 檢查狀態碼 → 檢查 body」，和你剛才用 `curl` 手動做的事一樣，差別是它會自動比對結果。
4. 和 Day 15 的版本比較：每一種錯誤都有自己的測試，同時檢查狀態碼與 `{ "error": ... }` 的內容。

## 規範重點

- **錯誤對應狀態碼只寫在一個地方**。新增一種錯誤時只要改 `toErrorResponse`，handler 裡不寫 `try`／`catch`。
- **狀態碼要誠實**。client 的錯回 4xx，server 的錯回 5xx。失敗時不要回 `200` 再把錯誤訊息塞進 body。
- **錯誤回應只有一種格式**：`{ "error": string }`。client 只要學一種讀法。
- **500 不洩漏細節**。沒預料到的錯誤用 `console.error` 留在 server，client 只拿到固定的一句話。
- **測試用 `port: 0`，測完一定 `stop()`**。寫死 port 的測試會在 port 被佔用時失敗。
- **測試要能失敗**。寫完測試，故意把程式改壞一次，確認它會變紅。

## 常見錯誤

| 錯誤訊息或現象                                       | 原因                                                     | 修法                                                     |
| ---------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| `Failed to start server. Is port 3000 in use?`       | 上一個 server 還沒關，或別的程式佔用 3000                | 到原本的終端機按 Ctrl+C，或改掉範例裡的 `PORT`           |
| `curl: (7) Failed to connect to localhost port 3000` | server 沒有啟動                                          | 先在另一個終端機啟動 server                              |
| `POST` 得到 400「request body 必須是合法的 JSON」    | `-d` 的內容不是合法 JSON，常見是屬性名稱沒加雙引號       | JSON 裡一律用雙引號，整段再用單引號包起來                |
| 送錯的資料卻得到 500                                 | 丟出的不是 `ValidationError`，或沒交給 `toErrorResponse` | 用課程的錯誤類別丟錯，並確認 `error` 選項有設定          |
| 500 的 body 出現資料庫或程式內部的訊息               | 把原本的 `error.message` 回給 client                     | 500 一律回固定的一句話，細節用 `console.error`           |
| 每個 handler 都包了一層 `try`／`catch`               | 沒有用 `error` 選項集中處理                              | 拿掉 handler 裡的 `try`／`catch`，交給 `toErrorResponse` |
| 測試永遠通過，程式改壞了也一樣                       | 測試沒有檢查狀態碼或 body                                | 用 `expect` 檢查兩者，並故意改壞程式確認測試會失敗       |

## 練習

練習檔在 `exercises/`。每個檔案裡標著 `TODO` 的地方就是你要改的地方。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test day-16
```

| 練習                                                   | 內容                                                    | 類型 |
| ------------------------------------------------------ | ------------------------------------------------------- | ---- |
| [`01-error-mapping.ts`](exercises/01-error-mapping.ts) | 錯誤對應狀態碼、統一的錯誤格式、接住格式錯誤的 JSON     | 必修 |
| [`02-api-checks.ts`](exercises/02-api-checks.ts)       | 寫出抓得到錯的 API 檢查，對正確與寫壞的 server 各跑一次 | 必修 |
| [`03-todo-client.ts`](exercises/03-todo-client.ts)     | 用 `fetch` 寫 Todo API 的 client 函式，把錯誤轉成例外   | 加練 |

還沒作答時，`examples/` 裡的測試會通過，三個練習的測試會失敗，這是正常的。練習 02 的檢查要對 [`examples/notes-api.ts`](examples/notes-api.ts) 通過，先讀一下這個 API 怎麼回應錯誤。卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-error-mapping.ts`（必修）

把錯誤變成狀態碼，而且全部集中在一個地方做。`InvalidBodyError` 與 `NoteNotFoundError` 兩個錯誤類別已經寫好，不要改。

- **`statusCodeOf(error)`**：用 `instanceof` 分辨錯誤，回傳它要變成的狀態碼：`InvalidBodyError` 是 `400`，`NoteNotFoundError` 是 `404`，其他一律是 `500`。
- **`toErrorResponse(error)`**：組出錯誤的回應，用 `Response.json({ error: ... }, { status: ... })` 回傳。狀態碼用 `statusCodeOf` 決定，body 一律是 `{ "error": string }`：400 與 404 放錯誤本身的訊息，500 一律放 `"伺服器發生未預期的錯誤"`，因為真正的訊息可能透露 server 內部怎麼運作，不能給外面看。
- **`readJson(request)`**：把 request 的 body 讀成 JSON 並回傳。body 不是合法的 JSON 時，`request.json()` 會丟出 `SyntaxError`；把它接住，改丟 `new InvalidBodyError("body 必須是合法的 JSON")`，這樣 client 拿到的是 400，不是 500。

### 練習 2：`02-api-checks.ts`（必修）

寫出抓得到壞掉的 API 的檢查。每個函式對 `baseUrl` 上的筆記 API 送一個 request，再用 `expect` 檢查回應：回應正確時函式直接結束，不正確時 `expect` 會丟出錯誤，檢查就失敗。測試會把每個檢查跑兩次，對 `examples/notes-api.ts` 寫好的 API 必須通過，對故意放了一個 bug 的 server 必須失敗；兩邊都通過的檢查等於什麼都沒檢查。

- **`checkCreateReturns201(baseUrl)`**：送出 `POST /notes`，body 是 `{ "text": "記得帶傘" }`。檢查狀態碼是 201，而且 body 有 `"text": "記得帶傘"` 與一個數字的 `"id"`。檔案提示的寫法是 `expect(body).toEqual({ id: expect.any(Number), text: "記得帶傘" })`。
- **`checkMissingNoteIs404(baseUrl)`**：送出 `GET /notes/999`，這筆筆記不存在。檢查狀態碼是 404，而且 body 是 `{ "error": <任何文字> }`。檔案提示 `expect.any(String)` 可以比對任何文字。
- **`checkBadBodyIs400(baseUrl)`**：送出 `POST /notes`，body 是 `{ "text": 42 }`，而 `text` 必須是文字。檢查狀態碼是 400，而且 body 是 `{ "error": <任何文字> }`。

### 練習 3：`03-todo-client.ts`（加練）

寫 Todo API 的 client 這一邊：別的程式要用 `examples/todo/http-api.ts` 的 Todo API 時，呼叫的就是這些函式。測試會在一個空的 port 啟動那個真的 server，把它的網址當成 `baseUrl` 傳進來。`ApiError` 已經寫好，不要改。

每個送出 request 的函式都要遵守三條規則：用 `new URL(path, baseUrl)` 組出網址；狀態碼不是成功時（用 `response.ok` 判斷），讀出 JSON body，丟出 `new ApiError(response.status, errorMessageOf(body))`；回應的 body 在檢查之前是 `unknown`，用 `isTodoData` 檢查。

- **`errorMessageOf(body)`**：從 `{ "error": "找不到..." }` 這種錯誤 body 裡取出訊息並回傳。body 不是這個形狀時，回傳 `"未知的錯誤"`。
- **`createTodo(baseUrl, title)`**：對應 C。送出 `POST /todos`，body 是 `{ "title": title }`，回傳 server 建立的那筆待辦事項。
- **`listTodos(baseUrl, filter)`**：對應 R。送出 `GET /todos?filter=<filter>`，回傳 server 回應的待辦事項陣列；檔案提示陣列裡的每一筆都要檢查。
- **`completeTodo(baseUrl, id)`**：對應 U。送出 `PATCH /todos/<id>`，body 是 `{ "done": true }`，回傳更新後的那筆待辦事項。
- **`deleteTodo(baseUrl, id)`**：對應 D。送出 `DELETE /todos/<id>`，不回傳任何東西。204 的回應沒有 body，所以不要去讀。

### 延伸挑戰（加練）

1. 幫 Todo API 加上修改優先度：讓 `PATCH /todos/:id` 接受 `"priority"`。你需要改 `parseTodoChangesBody`、在 `TodoService` 加一個方法，並在 `http-api.test.ts` 補上成功與失敗的測試。
2. 「已經有一筆未完成的同名待辦事項」目前回 400。HTTP 另外有一個 409 Conflict，意思是「和現有的資料衝突」。新增一個錯誤類別，讓這種情況回 409，並說說看這樣做對 client 有什麼好處。
3. 從 `http-api.test.ts` 挑一個測試，故意把 `http-api.ts` 改壞，讓那個測試失敗。再把程式改回來，確認測試回到通過。

## 自我檢查清單

- [ ] 我能說出 400、404、500 各自是誰的錯，以及 client 收到後該做什麼。
- [ ] 我能說出 `ValidationError` 與 `TodoNotFoundError` 各自變成哪個狀態碼，以及這件事寫在哪裡。
- [ ] 我能說出為什麼 500 的回應不帶原本的錯誤訊息。
- [ ] 我能說出格式錯誤的 JSON 為什麼要回 400，以及要在哪裡接住它。
- [ ] 我能用 `port: 0` 與 `fetch` 寫出一個檢查狀態碼與 body 的測試。
- [ ] 我能說出怎麼確認一個測試真的抓得到錯。
- [ ] 我能啟動 server、用 `curl -i` 做完一輪 CRUD 與錯誤情況，再用 Ctrl+C 關閉它。
- [ ] `bun test day-16` 全部通過。

## 下一課

[Day 17 — TypeScript 設計規範（二）＋總複習](../day-17-ts-conventions-2-capstone/README.md)：Todo App 的功能到今天全部完成。明天回頭整理型別，用泛型把 `TodoRepository` 變成可以重複使用的 `Repository`，並驗收三週的成果。
