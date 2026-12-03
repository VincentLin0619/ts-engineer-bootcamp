# Day 13 — API 是什麼與 HTTP 基礎

> 第 3 週｜API 開發｜必修約 60 分鐘，加練可到 3 小時

## 學習目標

完成今天的課程後，你能夠：

- 用一句話說出 API 是什麼，並指出課程裡你已經用過的 API。
- 說出 API 能做的三類事情：使用別人的功能、讓別人使用你的功能、讓程式之間自動串接。
- 說出 client 與 server 各自做什麼，以及一個 request 和一個 response 由哪些部分組成。
- 把 HTTP 方法與 REST 網址對應到 CRUD，並讀懂 200、201、204、400、401、403、404、429、500 這些狀態碼。
- 用 `curl -v` 看實際送出與收到的 HTTP 內容。

## 時間分配

| 區塊 | 內容                 | 時間       |
| ---- | -------------------- | ---------- |
| 必修 | 觀念說明＋圖解       | 25 分鐘    |
| 必修 | 逐步解說（步驟 1–3） | 15 分鐘    |
| 必修 | 練習 01、02          | 20 分鐘    |
| 加練 | 練習 03、延伸挑戰    | 30–90 分鐘 |

## 今天的 Todo 進度

昨天的 Todo App 是 CLI → `TodoService` → `TodoRepository` → SQLite，只有坐在這台電腦的終端機前才能操作。接下來四天要讓其他程式也能透過網路使用它。今天先不寫程式，而是先把「約定」寫下來：Todo API 有哪些端點、每個端點收什麼、成功時回什麼。`examples/todo/` 和 Day 12 完全一樣。

| 方法與路徑          | CRUD | 成功狀態碼 | 說明                                               |
| ------------------- | ---- | ---------- | -------------------------------------------------- |
| `POST /todos`       | C    | 201        | body：`{ "title": string, "priority"?: Priority }` |
| `GET /todos`        | R    | 200        | 可加 `?filter=all｜open｜done`                     |
| `GET /todos/:id`    | R    | 200        |                                                    |
| `PATCH /todos/:id`  | U    | 200        | body：`{ "title"?: string, "done"?: boolean }`     |
| `DELETE /todos/:id` | D    | 204        |                                                    |

這張表就是 Todo API 的約定。Day 14 先學怎麼使用別人的 API，Day 15 照著這張表把 Todo API 寫出來，Day 16 讓它在出錯時也回得正確。

## 觀念說明

### 1. API 是什麼

API（Application Programming Interface，應用程式介面）是**使用一段程式的約定**：給它什麼、它會回什麼、出錯時會怎樣。使用的人只需要知道約定，不需要知道裡面怎麼做。

```text
              約定（API）
  使用的人 ──────────────▶ 提供功能的程式
            給什麼、回什麼          裡面怎麼做
            出錯時怎樣              使用的人看不到
```

就像餐廳的菜單：你照著菜單點菜，不需要知道廚房怎麼做。只要菜單不變，廚房換了廚師、換了做法，你點菜的方式都一樣。

### 2. 你已經用過的 API

「API」不是新東西。這門課從第一週就一直在用，只是沒有叫它的名字：

> ▶ 插畫：[API 是使用一段程式的約定，你已經在四個地方用過它](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-13/#story-day13-apis-you-used)

```mermaid
flowchart TD
  A["API：使用一段程式的約定"] --> B["類別的公開方法<br/>Day 08：todo.complete()"]
  A --> C["介面<br/>Day 09：TodoRepository"]
  A --> D["Bun 內建的 API<br/>Day 11：Bun.file().text()"]
  A --> E["Web API<br/>今天：透過網路的 HTTP request"]
```

重點：

- 最基本的是函式簽名：Day 03 的 `formatTodo(todo: Todo): string` 寫明了給一筆 `Todo`、回一行文字。呼叫它的人不必知道它怎麼排版。
- `Todo` 類別的 `#` 私有欄位是內部做法，`complete()`、`toData()` 這些公開方法是約定。內部改了，約定不變，使用 `Todo` 的程式就不用改。
- `TodoRepository` 是最明顯的約定：`TodoService` 只認得這個介面，所以換成 JSON 檔、SQLite 都不用改它。
- Bun 讀檔的 API 是 `Bun.file(...).text()`。Bun 怎麼和作業系統溝通，你不需要知道。
- Web API 是同一個觀念，差別只在呼叫要**透過網路**傳過去。約定的內容也一樣：要送什麼 request、會收到什麼 response。

### 3. API 能做的三類事情

Web API 讓兩支在不同電腦上的程式能互相使用對方的功能。實際的用途分成三類：

| 用途                 | 例子                                                       | 這門課            |
| -------------------- | ---------------------------------------------------------- | ----------------- |
| 使用別人的資料或功能 | 查天氣、匯率、地圖，呼叫 AI 模型。你只要送 request         | Day 14 動手做     |
| 讓別人使用你的功能   | 寫好 Todo 後端，網頁、手機 App、CLI 都能用同一份資料與規則 | Day 15、16 動手做 |
| 讓程式之間自動串接   | 付款完成時，金流服務主動送 request 通知你的 server         | 只介紹觀念        |

第三類叫 webhook：平常是你去問別人，webhook 則是反過來，你先給對方一個網址，事情發生時由對方來呼叫你。它用的還是同一套 HTTP，只是 client 與 server 的角色對調。

### 4. client 與 server

HTTP 是兩支程式之間「一問一答」的規則。發問的一方叫用戶端（client），回答的一方叫伺服器（server）。client 送出一個請求（request），server 回一個回應（response），一問配一答。

- server 啟動後一直開著，等別人來問。它不會主動找 client。
- client 用網址（URL）指出要問誰、問什麼：

```text
http://localhost:3000/todos?filter=open
  │        │       │     │        │
  │        │       │     │        └─ query string：附加的條件，? 後面
  │        │       │     └─ 路徑（path）：要操作哪一個資源
  │        │       └─ port：那台電腦上的哪一支程式
  │        └─ 主機（host）：哪一台電腦。localhost 是「我自己這台」
  └─ 協定（protocol）：用 HTTP 的規則溝通
```

### 5. request 與 response 的結構

request 與 response 都是有固定格式的文字。下面是「新增一筆待辦事項」的一問一答：

```text
request（client → server）
POST /todos HTTP/1.1                  ← 方法（method）＋路徑：要做什麼、對誰做
Content-Type: application/json        ← 標頭（header）：補充說明，這裡是「body 是 JSON」
                                      ← 空一行，標頭結束
{ "title": "買牛奶" }                  ← 內容（body）：要送過去的資料，GET 與 DELETE 通常沒有

response（server → client）
HTTP/1.1 201 Created                  ← 狀態碼（status code）：結果如何
Content-Type: application/json        ← 標頭
                                      ← 空一行
{ "id": 1, "title": "買牛奶", "done": false, "priority": "medium" }   ← body
```

body 用的格式是 Day 11 學過的 JSON。物件不能直接放進網路，要先用 `JSON.stringify` 轉成文字，對方收到後再轉回值。

下圖是同一次一問一答，依時間順序：

> ▶ 插畫：[client 送出 POST 與 GET 兩個 request，server 各回一個 response](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-13/#story-day13-request-response)

```mermaid
sequenceDiagram
  participant C as client
  participant S as server
  C->>S: request：POST /todos，標頭，body 是 JSON
  S->>S: 讀出 body、新增一筆資料
  S-->>C: response：201 Created，標頭，body 是新的那一筆
  C->>S: request：GET /todos/1
  S-->>C: response：200 OK，body 是那一筆
```

重點：

- 一定是 client 先問，server 才答。一個 request 只會得到一個 response。
- 實線是 request，虛線是 response。

> ▶ 動畫演示：[一個 request 從 client 出發，到 server 再帶著 response 回來](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-13/#anim-day13-http-exchange)

### 6. HTTP 方法與 REST

REST 是一種設計 API 的慣例：**網址是名詞，方法是動詞**。網址指出資源（resource），`/todos` 是「所有待辦事項」，`/todos/2` 是「id 為 2 的那一筆」。要做什麼動作由 HTTP 方法決定，網址裡不放動詞（不寫 `/createTodo`）。

| 方法     | 意思         | CRUD |
| -------- | ------------ | ---- |
| `POST`   | 新增一筆     | C    |
| `GET`    | 讀取         | R    |
| `PATCH`  | 修改部分欄位 | U    |
| `DELETE` | 刪除         | D    |

所以「Todo 進度」那張表裡，`POST /todos` 讀作「在所有待辦事項裡新增一筆」，`DELETE /todos/2` 讀作「刪除 id 為 2 的那一筆」。`:id` 是路由參數（route parameter），代表「這個位置可以是任何文字」。

### 7. 狀態碼

狀態碼是三位數字，client 不必讀 body 就知道結果。先看第一位數字：`2` 是成功，`4` 是 client 的問題，`5` 是 server 的問題。

| 狀態碼 | 名稱                  | 什麼時候用                                |
| ------ | --------------------- | ----------------------------------------- |
| 200    | OK                    | 成功，body 裡有資料                       |
| 201    | Created               | 成功，而且新增了一筆資料                  |
| 204    | No Content            | 成功，沒有東西要回傳（例如刪除）          |
| 400    | Bad Request           | request 的資料不合規則，client 改了才能過 |
| 401    | Unauthorized          | 沒有證明你是誰，例如沒帶或帶錯 API key    |
| 403    | Forbidden             | 知道你是誰，但你沒有權限做這件事          |
| 404    | Not Found             | 沒有這個路徑，或沒有這個 `id` 的資料      |
| 429    | Too Many Requests     | 短時間內送太多 request，要等一下再送      |
| 500    | Internal Server Error | server 自己出錯，client 沒做錯事          |

### 8. 親眼看 HTTP：`curl -v` 與 Network 面板

HTTP 的內容平常看不到，但有兩個工具可以把它攤開來看。API 出問題時，第一步就是看實際送出與收到了什麼。

`curl` 是終端機裡的 client。加上 `-v`（verbose，囉嗦模式）會把整段對話印出來：

```text
> GET /hello HTTP/1.1                       ← > 開頭：curl 送出的 request
> Host: localhost:3000
> Accept: */*
>
< HTTP/1.1 200 OK                           ← < 開頭：server 回的 response
< Content-Type: application/json;charset=utf-8
<
{"message":"你好，HTTP！"}                  ← body
```

`*` 開頭的行是 curl 自己的說明，例如連到哪台電腦。

瀏覽器也有同樣的工具：按 <kbd>F12</kbd>（Mac 是 <kbd>⌘</kbd>+<kbd>⌥</kbd>+<kbd>I</kbd>）打開開發者工具，切到 **Network** 分頁，再重新整理網頁。每一列是一個 request，點進去可以看到它的標頭（Headers）、送出的內容（Payload）與回應（Response）。

### 9. REST 不是唯一的做法

這門課的 API 都用 REST 的慣例，它是目前最常見的。你之後還會遇到：

- **GraphQL**：只有一個網址，client 在 request 裡寫明「我要哪些欄位」，server 只回那些欄位。
- **WebSocket**：連線建立後一直開著，server 可以主動推訊息給 client，適合聊天室、即時通知。

另外，HTTP 是**無狀態**（stateless）的：server 不會記得上一個 request 是誰送的，每個 request 都要自己帶齊需要的資訊。所以需要辨認身分時，每次都要附上證明，例如 Day 14 的 API key。

## 逐步解說

以下每一步對應 `examples/` 裡的一個檔案。請在專案根目錄執行指令。

### 步驟 1：你已經用過的 API

檔案：[`examples/01-apis-you-know.ts`](examples/01-apis-you-know.ts)

```bash
bun run day-13-what-is-an-api/examples/01-apis-you-know.ts
```

1. 第一段用 `Todo` 類別：`new Todo(1, "買牛奶")`、`complete()`、`toData()` 都是公開的約定，`#` 開頭的欄位你碰不到。
2. 第二段把同一個函式 `addAndCount` 交給兩種 Repository。函式只認得 `TodoRepository` 介面，所以兩次都印出 `1 筆`。
3. 第三段用 Bun 內建的 `Bun.file(...).text()` 讀出這一課的 README，印出第一行。
4. 第四段是 Web API：`Bun.serve` 在這支程式裡開了一個 server，`fetch` 透過網路呼叫它，拿回狀態碼 `200` 與一個物件。`Bun.serve` 與 `fetch` 的細節，Day 14、15 會分別說明，今天先看「呼叫 → 拿到結果」這件事和前三段一樣。

### 步驟 2：HTTP 訊息長什麼樣子

檔案：[`examples/02-raw-http.ts`](examples/02-raw-http.ts)

```bash
bun run day-13-what-is-an-api/examples/02-raw-http.ts
```

1. 程式裡同時有 server 和 client。client 用 `fetch` 送出 `POST /todos`，body 是 `{"title":"買牛奶"}`。
2. 「server 收到的 request」照 HTTP 的順序印出：第一行是方法、路徑與版本，接著是標頭，空一行，最後是 body。和「觀念說明 5」的圖一樣。
3. 「client 收到的 response」也是同樣的順序：第一行是 `HTTP/1.1 201 Created`，接著是標頭，空一行，最後是 body。
4. 注意兩邊的 body 都是文字。物件要先用 `JSON.stringify` 轉成文字才能送出，收到之後再轉回值。

### 步驟 3：用 `curl -v` 看真的 server

檔案：[`examples/03-hello-server.ts`](examples/03-hello-server.ts)

這個範例和其他的不同：它**不會自己結束**，因為 server 的工作就是一直等 request。

1. 在終端機啟動 server。看到下面兩行就代表它在等了：

   ```bash
   bun run day-13-what-is-an-api/examples/03-hello-server.ts
   ```

   ```text
   server 已啟動：http://localhost:3000/hello
   按 Ctrl+C 關閉伺服器
   ```

2. **另外開一個終端機視窗**，執行：

   ```bash
   curl -v http://localhost:3000/hello
   curl -v http://localhost:3000/nothing-here
   ```

   第一個得到 `< HTTP/1.1 200 OK` 與 JSON body。第二個路徑不存在，得到 `< HTTP/1.1 404 Not Found`。對照「觀念說明 8」，找出 request 行、標頭、空行與 body。

3. 用瀏覽器打開 `http://localhost:3000/hello`，打開開發者工具的 Network 分頁後重新整理，點那一列，看看 Headers 與 Response。
4. 回到第一個終端機，按 **Ctrl+C** 關閉 server。再執行一次 `curl http://localhost:3000/hello`，會得到 `curl: (7) Failed to connect`，因為沒有人在那個 port 等了。

## 規範重點

- **先定約定，再寫實作**。端點表、狀態碼、body 的形狀先寫下來，雙方才有共同的依據。今天的端點表就是 Day 15 的規格。
- **網址是名詞，方法是動詞**。網址裡不放 `create`、`delete` 這類動詞，要做什麼由 HTTP 方法決定。
- **資源名稱用複數**：`/todos`、`/notes`。一筆用 `/todos/:id`。
- **狀態碼要誠實**。成功用 2xx，client 的錯用 4xx，server 的錯用 5xx。不要回 `200` 再把錯誤訊息塞進 body。
- **出問題先看原始內容**。用 `curl -v` 或 Network 面板確認實際送出與收到了什麼，不要用猜的。

## 常見錯誤

| 錯誤訊息或現象                                       | 原因                                    | 修法                                           |
| ---------------------------------------------------- | --------------------------------------- | ---------------------------------------------- |
| `curl: (7) Failed to connect to localhost port 3000` | server 沒有啟動，或已經按 Ctrl+C 關掉了 | 先在另一個終端機啟動 server                    |
| `Failed to start server. Is port 3000 in use?`       | 上一個 server 還沒關                    | 到原本的終端機按 Ctrl+C                        |
| 範例跑完終端機停住，不會回到提示字元                 | `03-hello-server.ts` 本來就會一直開著   | 按 Ctrl+C 結束                                 |
| `curl -v` 印出太多行看不懂                           | `*` 開頭的是 curl 的說明                | 只看 `>`（送出）與 `<`（收到）開頭的行         |
| 把 401 和 403 搞混                                   | 兩者都和「能不能用」有關                | 401 是「不知道你是誰」，403 是「知道，但不准」 |

## 練習

練習檔在 `exercises/`。每個檔案裡標著 `TODO` 的地方就是你要改的地方。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test day-13
```

| 練習                                                       | 內容                                                | 類型 |
| ---------------------------------------------------------- | --------------------------------------------------- | ---- |
| [`01-http-message.ts`](exercises/01-http-message.ts)       | 拆解 request 行、status 行，找出標頭的值            | 必修 |
| [`02-http-vocabulary.ts`](exercises/02-http-vocabulary.ts) | 方法對應 CRUD、狀態碼分類、誰該修正、組出 REST 端點 | 必修 |
| [`03-api-contract.ts`](exercises/03-api-contract.ts)       | 為任何資源寫出五個端點的約定                        | 加練 |

還沒作答時，`examples/todo/` 的主線測試會通過，三個練習的測試會失敗，這是正常的。卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-http-message.ts`（必修）

HTTP 訊息就是文字：第一行說明這次要做什麼，接著是標頭，一行一個。三個函式各讀出其中一部分，還不需要 server。

- **`parseRequestLine(line)`**：把 request 的第一行拆開，回傳 `method`、`path`、`query`。這一行剛好是用一個空格隔開的三段：方法、目標、版本，檔案提示用 `.split(" ")` 切開；目標裡 `?` 前面的文字是 `path`，後面的文字是 `query`，沒有 `?` 時 `query` 是 `""`。不是剛好三段時，丟出 `new Error("不是合法的 request 行")`。
- **`parseStatusLine(line)`**：把 response 的第一行拆開，回傳 `status`（數字）與 `reason`。這一行依序是版本、狀態碼、原因；原因裡可以有空格，所以第二個空格之後全部都是 `reason`，例如 `"HTTP/1.1 404 Not Found"` 的 `reason` 是 `"Not Found"`。
- **`headerValue(lines, name)`**：在一行一行的標頭裡找出某一個標頭的值，找不到時回傳 `undefined`。每一行長得像 `"Name: value"`；標頭名稱不分大小寫（檔案提示用 `.toLowerCase()` 比較），所以 `"content-type"` 找得到 `"Content-Type"`。只在第一個 `:` 切開，因為 `"localhost:3000"` 這種值自己也有冒號；值前後的空格要去掉。

### 練習 2：`02-http-vocabulary.ts`（必修）

四個函式，練 HTTP 與 REST 的用詞：方法、狀態碼、端點。

- **`crudLetterOf(method)`**：回傳 HTTP 方法在 REST API 裡代表的 CRUD 字母：`"POST"` 是 `"C"`，`"GET"` 是 `"R"`，`"PATCH"` 是 `"U"`，`"DELETE"` 是 `"D"`。其他文字沒有對應的字母，回傳 `undefined`。
- **`statusGroupOf(status)`**：回傳狀態碼屬於哪一組：200 到 299 是 `"success"`，400 到 499 是 `"client-error"`，500 到 599 是 `"server-error"`。其他數字不屬於任何一組，回傳 `undefined`。
- **`whoShouldFix(status)`**：回答「誰要先改，這個 request 才會成功」，檔案提示用 `statusGroupOf`。client 的錯（4xx）由 client 修正，回傳 `"client"`；server 的錯（5xx）由管理 server 的人修正，回傳 `"server"`；成功不需要修正，回傳 `undefined`。
- **`restEndpoint(letter, resource, id)`**：組出 `"<METHOD> <path>"` 形式的 REST 端點。方法由字母決定：`C` 是 `POST`，`R` 是 `GET`，`U` 是 `PATCH`，`D` 是 `DELETE`；路徑是資源名稱，有給 `id` 時再加上 `/<id>`，例如 `restEndpoint("C", "notes")` 是 `"POST /notes"`，`restEndpoint("R", "notes", 7)` 是 `"GET /notes/7"`。

### 練習 3：`03-api-contract.ts`（加練）

寫 server 之前要先講好約定：有哪些端點，成功時各回哪個狀態碼。這裡把 Todo API 的那張表寫成任何資源名稱都能用的版本。

- **`contractFor(resource)`**：回傳這個資源的五個端點，每個端點有 `method`、`path`、`status`。順序固定是：`POST /<resource>` 回 201、`GET /<resource>` 回 200、`GET /<resource>/:id` 回 200、`PATCH /<resource>/:id` 回 200、`DELETE /<resource>/:id` 回 204。例如 `contractFor("notes")[0]` 是 `{ method: "POST", path: "/notes", status: 201 }`。
- **`formatContract(endpoints)`**：用 `map` 把每個端點變成一行 `"<method> <path> → <status>"`，回傳這些文字組成的陣列，例如 `"POST /notes → 201"`。

### 延伸挑戰（加練）

1. 幫一個「書籍借閱」服務設計 API：至少有書（books）與借閱紀錄（loans）兩種資源。寫出端點表，並說明「還書」該用哪個方法、哪個路徑。
2. 用 `curl -v` 連到一個你常用的網站首頁（例如 `curl -v https://example.com`），找出它回的狀態碼與 `Content-Type`。
3. 打開任何一個網站，用瀏覽器的 Network 面板找出一個回應是 JSON 的 request。它的方法、路徑、狀態碼各是什麼？

## 自我檢查清單

- [ ] 我能用一句話說出 API 是什麼，並舉出課程裡用過的三種 API。
- [ ] 我能說出 API 能做的三類事情，以及 webhook 和一般 request 的差別。
- [ ] 我能說出 request 與 response 各有哪些部分。
- [ ] 我能把 `POST`、`GET`、`PATCH`、`DELETE` 對應到 CRUD，並讀懂 Todo API 的端點表。
- [ ] 我能說出 200、201、204、400、401、403、404、429、500 各自是什麼意思，以及誰該修正。
- [ ] 我能啟動 server、用 `curl -v` 看完整的 request 與 response，再用 Ctrl+C 關閉它。
- [ ] `bun test day-13` 全部通過。

## 下一課

[Day 14 — 呼叫 API：用 `fetch` 當 client](../day-14-calling-apis/README.md)：今天學會了 API 的約定長什麼樣子。明天當使用的一方，讀懂一份 API 文件，用 `fetch` 呼叫它，並處理 API key、錯誤與逾時。
