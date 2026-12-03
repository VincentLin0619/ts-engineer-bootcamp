# Day 14 — 呼叫 API：用 fetch 當 client

> 第 3 週｜API 開發｜必修約 60 分鐘，加練可到 3 小時

## 學習目標

完成今天的課程後，你能夠：

- 讀懂一份 API 文件，找出端點、參數、身分驗證方式、回應格式與錯誤碼。
- 用 `URL` 與 `URLSearchParams` 組出網址，用 `fetch` 送出帶標頭的 request。
- 分辨「收到錯誤的狀態碼」與「根本沒收到回應」兩種失敗，並用 `AbortSignal.timeout` 設定逾時。
- 把 API key 存在 `.env`、用 `Bun.env` 讀取，並說出它為什麼絕對不能進 git。
- （加練）一頁一頁讀完分頁資料，並只在值得重試時重試。

## 時間分配

| 區塊 | 內容                 | 時間       |
| ---- | -------------------- | ---------- |
| 必修 | 觀念說明＋圖解       | 25 分鐘    |
| 必修 | 逐步解說（步驟 1–4） | 15 分鐘    |
| 必修 | 練習 01、02          | 20 分鐘    |
| 加練 | 練習 03、延伸挑戰    | 30–90 分鐘 |

## 今天的 Todo 進度

`examples/todo/` 和 Day 12 一樣，今天不改。Day 13 寫好了 Todo API 的約定，明天才要把它做出來。今天先站到使用的一方：讀一份別人寫的 API 文件，用 `fetch` 呼叫它。明天你的 Todo API 完成之後，網頁、手機 App 就是用今天這套方法呼叫它。

## 觀念說明

### 1. 先讀 API 文件

使用別人的 API，第一步永遠是讀文件。文件就是 Day 13 說的「約定」：要送什麼、會收到什麼、出錯時會怎樣。

今天練習用的是一個**假的天氣 API**（[`examples/weather-api/server.ts`](examples/weather-api/server.ts)）。真的天氣 API 要註冊帳號、需要網路，資料還一直在變，不適合拿來寫測試。這個假 API 在你的電腦上執行，資料固定，但 API key、付費方案、速率限制、分頁、回應很慢這些真實情況它都有。下面是它的文件，寫法和真的 API 服務商一樣。

**天氣 API 文件**

- **身分驗證**：每個 request 都要帶標頭 `Authorization: Bearer <你的 API key>`。
- **方案**：`free`（免費）與 `pro`（付費）。
- **速率限制**：同一把 key，每 60 秒最多 60 次 request。超過時回 429，標頭 `Retry-After` 是要等幾秒。

| 方法與路徑      | 參數                   | 成功時的回應（200）                                                                                           |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `GET /weather`  | `city`：城市名稱，必填 | `{ "city": "台北", "temperatureC": 26, "condition": "多雲" }`                                                 |
| `GET /forecast` | `city`：城市名稱，必填 | `{ "city": "台北", "days": [{ "day": 1, "temperatureC": 26, "condition": "多雲" }, …] }`，只有 `pro` 方案能用 |
| `GET /cities`   | `page`：第幾頁，預設 1 | `{ "cities": ["台北", "台中", "台南"], "nextPage": 2 }`，最後一頁的 `nextPage` 是 `null`                      |

`condition` 只會是 `"晴"`、`"多雲"`、`"雨"` 其中之一。

| 狀態碼 | 什麼時候                          |
| ------ | --------------------------------- |
| 400    | 缺少 `city`，或 `page` 不是正整數 |
| 401    | 沒帶 key，或 key 不正確           |
| 403    | `free` 方案使用 `/forecast`       |
| 404    | 找不到這個城市，或沒有這個路徑    |
| 429    | 超過速率限制                      |

錯誤的 body 一律是 `{ "error": "說明" }`。

讀文件時，先找出這四件事：**網址怎麼組、身分怎麼證明、成功時回什麼、失敗時回什麼**。

### 2. 組出網址：`URL` 與 `URLSearchParams`

```text
http://localhost:4000/weather?city=%E5%8F%B0%E5%8C%97
└──────┬────────────┘└──┬───┘└──────────┬──────────┘
   基本網址            路徑        query string：city=台北，已經編碼
```

網址裡不能直接放中文、空格、`&`、`=` 這些字，要先編碼（encode）。不要自己拼字串，交給 `URL` 處理：

```ts
const url = new URL("/weather", baseUrl); // base address + path
url.searchParams.set("city", "台北"); // encoded for you
url.searchParams.get("city"); // "台北" again
```

自己拼接會出錯。城市名稱是 `A&B` 時，`` `/weather?city=${city}` `` 變成 `city=A&B`，server 會讀成「`city` 是 `A`，另外還有一個參數 `B`」。用 `searchParams.set` 就會正確編碼成 `city=A%26B`。

### 3. `fetch` 與 `Response`

`fetch` 送出 request，回傳一個 Promise，等到的是一個 `Response` 物件：

```ts
const response = await fetch(url, {
  method: "GET", // default, can be left out
  headers, // a Headers object
});
```

| 寫法                           | 拿到什麼                                       |
| ------------------------------ | ---------------------------------------------- |
| `response.status`              | 狀態碼，例如 `200`、`401`                      |
| `response.statusText`          | 狀態碼的說明，例如 `"OK"`、`"Unauthorized"`    |
| `response.ok`                  | 狀態碼在 200–299 之間時是 `true`               |
| `response.headers.get("名稱")` | 某個標頭的值，沒有時是 `null`                  |
| `await response.json()`        | 把 body 的 JSON 文字轉回值，型別當作 `unknown` |
| `await response.text()`        | body 的原始文字                                |

標頭用 `Headers` 物件準備：`const headers = new Headers(); headers.set("Authorization", "Bearer ...");`。

下圖是一次呼叫的完整過程。注意有**兩次** `await`：第一次等 response 的開頭（狀態碼與標頭），第二次等 body 讀完：

> ▶ 插畫：[第一次 `await` 先拿到狀態碼與標頭，檢查 `response.ok` 後，第二次 `await` 才讀完 body](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-14/#story-day14-fetch-two-awaits)

```mermaid
sequenceDiagram
  participant P as 你的程式
  participant A as 天氣 API
  P->>A: await fetch(url, { headers })
  A-->>P: Response：狀態碼與標頭
  P->>P: 檢查 response.ok
  P->>A: await response.json()
  A-->>P: body 讀完，轉成 unknown 的值
  P->>P: 檢查形狀，變成 Weather
```

重點：

- body 只能讀一次。讀過 `json()` 再讀 `text()`，會得到 `TypeError: Body already used`。
- 先看狀態碼，再決定怎麼讀 body。成功時 body 是天氣，失敗時是 `{ "error": ... }`。

> ▶ 動畫演示：[帶 key 的 request 拿回 200，沒帶 key 的拿回 401，而 `fetch` 沒有 throw](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-14/#anim-day14-fetch-lifecycle)

### 4. 回應是 `unknown`：先檢查再使用

API 回什麼，TypeScript 管不到。對方可能改版、可能出錯，所以 `response.json()` 的結果要當成 `unknown`，像 Day 11 檢查檔案內容那樣一步一步確認：

```ts
export function parseWeather(body: unknown): Weather {
  if (
    typeof body !== "object" ||
    body === null ||
    !("city" in body) ||
    typeof body.city !== "string"
    // ...the same for temperatureC and condition
  ) {
    throw new Error("回應格式不正確");
  }
  // ...
}
```

通過檢查之後，後面的程式就能放心使用 `Weather` 型別。不要用 `as Weather` 假裝資料是對的：型別檢查會通過，但執行時一樣會出錯，而且錯誤會出現在離原因很遠的地方。

### 5. 兩種失敗

呼叫 API 可能在兩個地方失敗，處理方式完全不同：

> ▶ 插畫：[沒收到 response 時 `fetch` 直接 throw；收到 4xx、5xx 時 `fetch` 不會 throw，要自己檢查](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-14/#story-day14-two-failures)

```mermaid
flowchart TD
  A["await fetch(url)"] --> B{"有收到 response 嗎？"}
  B -->|"沒有：連不上、逾時"| C["fetch 直接 throw<br/>用 try／catch 接住"]
  B -->|"有"| D{"response.ok？"}
  D -->|"true：2xx"| E["讀 body，檢查形狀後使用"]
  D -->|"false：4xx、5xx"| F["fetch 不會 throw<br/>要自己檢查並處理"]
```

| 情況              | 會發生什麼                           | 錯誤的名稱                  |
| ----------------- | ------------------------------------ | --------------------------- |
| 狀態碼是 4xx、5xx | 正常回傳 `Response`，`ok` 是 `false` | 沒有錯誤，要自己看 `status` |
| 連不上 server     | `fetch` throw                        | `TypeError`                 |
| 等太久，逾時      | `fetch` throw                        | `TimeoutError`              |

重點：

- **`fetch` 只在沒有收到回應時 throw**。401、404、500 都是「有回應」，`fetch` 認為自己成功了。很多初學者以為 404 會跳進 `catch`，結果把錯誤當成資料使用。
- 練習 02 的做法：狀態碼不是成功時，丟出自己的 `ApiError`，把狀態碼與 server 的訊息一起帶出去，讓呼叫的人決定怎麼處理。

### 6. 逾時：不要無限等待

server 可能很慢，甚至永遠不回應。沒有逾時的程式會一直卡在 `await fetch(...)`。用 `AbortSignal.timeout` 設一個上限：

```ts
const response = await fetch(url, {
  headers,
  signal: AbortSignal.timeout(2000), // give up after 2 seconds
});
```

時間到還沒收到回應時，`fetch` 會丟出名稱是 `TimeoutError` 的錯誤。上限要依情況決定：使用者在等畫面時，通常是幾秒；背景工作可以久一點。

### 7. API key 與 `.env`

API key 是你的帳號密碼。拿到它的人可以用你的額度、讓你付錢，甚至讀到你的資料。

**規則：API key 不可以寫在程式碼裡，也不可以 commit 進 git。** git 會保留所有歷史，就算之後刪掉那一行，舊的 commit 裡還是找得到。推上 GitHub 之後，自動掃描的機器人幾分鐘內就會發現它。

做法是把 key 放在專案根目錄的 `.env` 檔：

```text
WEATHER_API_KEY=這裡放你的 key
```

- 這個專案的 `.gitignore` 已經列了 `.env`，所以 git 不會追蹤它。用 `git status` 確認它沒有出現在清單裡。
- Bun 執行程式時，會自動載入**目前所在資料夾**的 `.env`，程式用 `Bun.env.WEATHER_API_KEY` 讀取。所以指令要在專案根目錄執行。
- 讀不到 key 時（`undefined` 或空字串）要給清楚的錯誤訊息，告訴使用的人該去哪裡設定。
- 專案裡 commit 一份 [`.env.example`](../.env.example)，只寫變數名稱、不寫值。別人 clone 專案後，複製一份改名成 `.env`，再填入自己的 key。
- 印出 key 時只印前幾個字，其餘用 `*` 遮住。log 常常會貼給別人看。
- 萬一 key 外洩了：立刻到 API 服務商的後台**撤銷**那把 key，換一把新的。只刪掉程式碼是不夠的。

### 8. 分頁與重試（加練）

資料很多時，API 會分頁回傳，每次只給一部分，並告訴你下一頁在哪裡。這個天氣 API 用 `nextPage`：不是 `null` 就繼續讀下一頁，是 `null` 就讀完了。

有些失敗等一下再試就會成功：429（太多 request）與 5xx（server 暫時出問題）。重試前要先問兩件事：

- **這個錯誤重試有用嗎？** 401、404 這類 client 的錯，重送一百次結果都一樣，不要重試。
- **重送安全嗎？** `GET` 只是讀資料，重送不會多做什麼。新增資料的 request 重送，可能會新增兩筆。Day 15 會說明怎麼判斷。

逾時與連不上 server 也常常是暫時的，對 `GET` 來說同樣值得重試，Day 15 會一起整理。練習 03 的 `withRetry` 為了簡單，只重試 429 與 5xx，而且失敗後立刻重試，沒有等待；延伸挑戰 3 會加上等待。

## 逐步解說

以下每一步對應 `examples/` 裡的一個檔案。請在專案根目錄執行指令。

### 步驟 1：組出網址

檔案：[`examples/01-url-and-query.ts`](examples/01-url-and-query.ts)

```bash
bun run day-14-calling-apis/examples/01-url-and-query.ts
```

1. `new URL("/weather", base)` 把路徑接在基本網址後面。
2. `searchParams.set("city", "台北")` 之後，網址裡的「台北」變成 `%E5%8F%B0%E5%8C%97`。`searchParams.get` 讀回來又是「台北」。
3. `New York` 的空格被編碼成 `+`。
4. 手動拼接 `city=A&B`：`city` 只剩 `A`，還多出一個參數 `B`。
5. 同樣的值交給 `searchParams.set`，`&` 被編碼成 `%26`，`city` 完整保留 `A&B`。

### 步驟 2：第一次呼叫

檔案：[`examples/02-first-fetch.ts`](examples/02-first-fetch.ts)

```bash
bun run day-14-calling-apis/examples/02-first-fetch.ts
```

1. `startWeatherApi` 在這支程式裡啟動假的天氣 API，示範用的 key 是範例自己決定的 `demo-key`。
2. 組網址、準備 `Authorization` 標頭，再 `await fetch(url, { headers })`。
3. 印出 `200 OK`、`response.ok` 是 `true`、`Content-Type` 是 JSON。
4. `await response.json()` 讀出 body，就是文件寫的天氣格式。
5. 最後同一個網址不帶標頭再送一次：得到 `401` 與 `ok` 是 `false`，但程式沒有出錯，`fetch` 正常回傳了。

### 步驟 3：會失敗的六種情況

檔案：[`examples/03-when-things-fail.ts`](examples/03-when-things-fail.ts)

```bash
bun run day-14-calling-apis/examples/03-when-things-fail.ts
```

1. `show` 用 `try`／`catch` 包住每一次呼叫：有收到 response 就印出狀態碼與 body，`fetch` throw 了就印出錯誤的名稱。
2. 前四種都有收到 response：沒帶 key 是 401，免費方案用 `/forecast` 是 403，找不到城市是 404，同一把 key 第 5 次呼叫超過了上限 4 次，是 429。
3. 注意 403 與 404 也算進次數：key 是對的，所以 API 有把它們記下來。沒帶 key 的那次在檢查 key 時就被擋下，不算。
4. 後兩種沒有收到 response，進了 `catch`：對已經關閉的 server 送 request 得到 `TypeError`，等一個要 300 毫秒才回應的 server 但只願意等 50 毫秒，得到 `TimeoutError`。

### 步驟 4：從 `.env` 讀 API key

檔案：[`examples/04-api-key-env.ts`](examples/04-api-key-env.ts)

1. 先直接執行。還沒有 `.env` 時，會印出提示並正常結束：

   ```bash
   bun run day-14-calling-apis/examples/04-api-key-env.ts
   ```

2. 在專案根目錄建立 `.env`，填一個你自己編的 key（這個假 API 會接受 `.env` 裡的任何 key）：

   ```bash
   cp .env.example .env
   ```

   打開 `.env`，把第一行改成 `WEATHER_API_KEY=my-first-key`。

3. 再執行一次。這次印出遮住大部分字元的 key、狀態碼 `200` 與花蓮的天氣。
4. 執行 `git status`。清單裡沒有 `.env`，因為 `.gitignore` 排除了它。
5. 試試看在別的資料夾執行，例如先 `cd day-14-calling-apis` 再 `bun run examples/04-api-key-env.ts`。又讀不到 key 了，因為 Bun 只載入目前所在資料夾的 `.env`。做完記得 `cd ..` 回到專案根目錄。

## 規範重點

- **網址交給 `URL` 組**。參數用 `searchParams.set`，不要自己拼字串。
- **每次都檢查狀態碼**。`fetch` 不會因為 4xx、5xx throw，`if (!response.ok)` 要自己寫。
- **外部資料一律先當 `unknown`**。API 的回應寫成 `parseXxx` 函式檢查，不要用 `as`。
- **每個呼叫都要有逾時**。用 `AbortSignal.timeout`，不要讓程式無限等待。
- **機密資料不進程式碼、不進 git**。API key 放 `.env`，commit 的是只有變數名稱的 `.env.example`。
- **只重試值得重試的錯誤**。429 與 5xx 可以；4xx 的其他錯誤重試也沒用。

## 常見錯誤

| 錯誤訊息或現象                                | 原因                                             | 修法                                                                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 404 的錯誤訊息被當成天氣資料使用              | 以為 `fetch` 遇到 4xx 會 throw，沒有檢查 `ok`    | 先 `if (!response.ok)`，再讀資料                                                                                                                                                      |
| `401`，body 說缺少 API key                    | 沒帶標頭，或少了 `Bearer ` 前綴                  | 標頭是 `Authorization: Bearer <key>`，中間有一個空格                                                                                                                                  |
| `TypeError: ECONNREFUSED: Unable to connect…` | 那個 port 沒有 server 在等                       | 確認 server 已啟動，網址與 port 正確                                                                                                                                                  |
| `TimeoutError: The operation timed out.`      | 超過 `AbortSignal.timeout` 設定的時間            | 檢查 server 是否太慢，或把上限調高                                                                                                                                                    |
| `TypeError: Body already used`                | 同一個 response 的 body 讀了兩次                 | 只讀一次，把結果存進變數                                                                                                                                                              |
| `SyntaxError: Unexpected end of JSON input`   | 對沒有 body 的 response（例如 204）呼叫 `json()` | 先看狀態碼，沒有 body 就不要讀                                                                                                                                                        |
| `Bun.env.WEATHER_API_KEY` 是 `undefined`      | 沒有 `.env`，或不是在專案根目錄執行指令          | 在專案根目錄建立 `.env`，並在那裡執行                                                                                                                                                 |
| API key 被 commit 進 git                      | 寫在程式碼裡，或 `.env` 沒有被 `.gitignore` 排除 | 立刻到服務商撤銷那把 key、換一把新的。把 key 移到 `.env`；如果 `.env` 本身被 commit 了，執行 `git rm --cached .env` 讓 git 不再追蹤它。舊的 commit 裡還是有那把 key，所以撤銷一定要做 |

## 練習

練習檔在 `exercises/`。每個檔案裡標著 `TODO` 的地方就是你要改的地方。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test day-14
```

| 練習                                                       | 內容                                         | 類型 |
| ---------------------------------------------------------- | -------------------------------------------- | ---- |
| [`01-build-url.ts`](exercises/01-build-url.ts)             | 組出網址與標頭，從環境變數讀出 API key       | 必修 |
| [`02-weather-client.ts`](exercises/02-weather-client.ts)   | 檢查回應、呼叫天氣 API，處理錯誤狀態碼與逾時 | 必修 |
| [`03-pages-and-retry.ts`](exercises/03-pages-and-retry.ts) | 讀完所有分頁，只在 429 與 5xx 時重試         | 加練 |

還沒作答時，`examples/` 裡的測試會通過，三個練習的測試會失敗，這是正常的。測試會自己啟動假的天氣 API，不需要 `.env`，也不需要網路。卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-build-url.ts`（必修）

三個函式：組出 request 的網址與標頭，再從環境變數讀出 API key。這個練習還不會送出任何 request。

- **`weatherUrl(baseUrl, city)`**：組出查詢一個城市的 `GET /weather` 網址並回傳。用 `new URL("/weather", baseUrl)` 建立，再用 `url.searchParams.set("city", city)` 放進城市。`searchParams` 會幫你編碼，中文、空格、`&`、`=` 都安全；不可以自己把城市接進文字裡。
- **`authHeaders(key)`**：組出證明身分的標頭並回傳。天氣 API 要的標頭是 `Authorization: Bearer <key>`：先 `new Headers()`，再用 `headers.set("Authorization", ...)` 設定。
- **`readApiKey(env)`**：從一組環境變數裡讀出 `WEATHER_API_KEY` 並回傳。真的程式會傳入 `Bun.env`，測試傳的是一般的物件。key 不存在或是 `""` 時，丟出 `new Error("找不到 WEATHER_API_KEY，請在專案根目錄的 .env 設定")`。參數的型別照抄就好，`Readonly<...>` 與 `Record<...>` 到 Day 17 會解釋。

### 練習 2：`02-weather-client.ts`（必修）

用 `fetch` 呼叫天氣 API，並處理回來的結果。先讀本課 README 的 API 文件；測試會啟動 `examples/weather-api/server.ts` 的假天氣 API，把它的網址當成 `baseUrl` 傳進來。`ApiError` 與 `errorMessageOf` 已經寫好，不要改。

- **`parseWeather(body)`**：檢查型別是 `unknown` 的回應 body，回傳 `Weather`。body 必須是物件，而且 `city` 是文字、`temperatureC` 是數字、`condition` 是 `"晴"`、`"多雲"` 或 `"雨"`；不符合就丟出 `new Error("回應格式不正確")`。
- **`getWeather(baseUrl, key, city, timeoutMs)`**：送出 `GET /weather?city=<city>`，帶著標頭 `Authorization: Bearer <key>`。回應沒問題時，把 JSON body 交給 `parseWeather`，回傳它的結果。其他情況這樣處理：
  - 逾時：把 `signal: AbortSignal.timeout(timeoutMs)` 傳給 `fetch`，等超過 `timeoutMs` 毫秒就放棄。逾時的時候 `fetch` 會丟出名稱是 `"TimeoutError"` 的錯誤，讓它繼續往上丟。
  - 錯誤的狀態碼：讀 body 之前先檢查 `response.ok`。是 `false` 時讀出 body，丟出 `new ApiError(response.status, errorMessageOf(body))`。錯誤的 body 不一定是 JSON，所以用 `await response.json().catch(() => null)` 讀：純文字的 body 會變成 `null`，`errorMessageOf` 就會給 `"未知的錯誤"`。
  - 網路錯誤（連不上 server）：同樣讓它繼續往上丟。

### 練習 3：`03-pages-and-retry.ts`（加練）

把每一頁都讀完，並且只在重試可能有用的時候重試。`ApiError` 已經寫好，和練習 2 的一樣，不要改。

- **`listAllCities(baseUrl, key)`**：用 `while` 迴圈一次要一頁：先 `GET /cities?page=1`，再第 2 頁，一直到回應的 `nextPage` 是 `null`。每一頁的回應長得像 `{ "cities": ["台北", ...], "nextPage": 2 }`，把每一頁的城市依序收集起來回傳。每次都要帶標頭 `Authorization: Bearer <key>`；回應不是 ok 時，丟出 `new ApiError(response.status, "讀取城市失敗")`。
- **`withRetry(task, attempts)`**：執行 `task` 並回傳它的結果，用 `for` 迴圈加 `try`／`catch`。`task` 丟出狀態碼是 429 或任何 5xx 的 `ApiError` 時再執行一次，連第一次在內最多執行 `attempts` 次；其他錯誤重試也修不好，要立刻丟出。每一次都失敗時，丟出最後一次的錯誤。`<T>` 是泛型，意思是「`task` 回傳某個型別 `T`，`withRetry` 也回傳 `T`」，角括號照抄就好，Day 17 會解釋。

### 延伸挑戰（加練）

1. 呼叫一個真的、不需要 key 的公開 API。例如 Open-Meteo 的天氣 API：`https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current=temperature_2m`。先讀它的文件，再用今天的方法組網址、檢查回應。這題需要網路，所以沒有測試。
2. 寫一個 `getForecast(baseUrl, key, city)`，呼叫 `/forecast`。分別用 `free` 與 `pro` 的 key 測試，確認 403 時丟出的 `ApiError` 帶著正確的訊息。
3. 改良練習 03 的 `withRetry`：收到 429 時讀 `Retry-After` 標頭，用 `await Bun.sleep(秒數 * 1000)` 等待之後再重試。

## 自我檢查清單

- [ ] 我能從 API 文件找出網址怎麼組、身分怎麼證明、成功與失敗時各回什麼。
- [ ] 我能用 `URL` 與 `searchParams` 組出帶中文參數的網址，並說出為什麼不要自己拼字串。
- [ ] 我能用 `fetch` 送出帶標頭的 request，並說出 `status`、`ok`、`json()` 各是什麼。
- [ ] 我能說出 `fetch` 什麼時候會 throw，什麼時候不會。
- [ ] 我能用 `AbortSignal.timeout` 設定逾時。
- [ ] 我能說出 API key 該放在哪裡、為什麼不能 commit，以及外洩時該怎麼辦。
- [ ] `bun test day-14` 全部通過。

## 下一課

[Day 15 — CRUD（三）：HTTP API](../day-15-crud-http-api/README.md)：今天是使用 API 的一方。明天換到另一邊，照著 Day 13 的端點表，用 `Bun.serve` 把 Todo API 做出來。
