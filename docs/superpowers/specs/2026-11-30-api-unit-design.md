# API 單元：把 Day 13 拆成四天

日期：2026-11-30

## 1. 目的

學員（這個 repo 的擁有者）想學 API 開發，而且要從「API 是什麼」開始。

現況：

- Day 13 在一天內講完 client／server、request／response、REST、狀態碼、`Bun.serve`、body 驗證、錯誤對應、測試，分量過重。
- 課程從來沒有定義「API」這個詞。Day 13 一開頭就講 HTTP。
- Day 11、Day 12 的課文已經用到「API」（「Bun 讀檔與寫檔的 API」、「`bun:sqlite` 的 API」），但沒有解釋，違反撰寫規範第 5 節。

學員不清楚 API 能做到什麼，因此內容範圍由 Claude 提出建議，學員已經同意。學員也把檔案結構交給 Claude 決定。

## 2. 目標、非目標、反目標

目標：學完 Day 13–16，學員能夠：

- 說出 API 是「使用一段程式的約定」。能認出課程裡已經用過的 API（函式簽名、`TodoRepository` 介面、Bun 內建 API），並說出 Web API 和它們的共通點。
- 說出 API 能做的三類事情：
  - 使用別人的資料或功能
  - 讓別人使用你的功能
  - 讓程式之間自動串接（webhook，只教觀念）
- 用 `fetch` 呼叫別人的 API，包括：
  - 讀懂 API 文件
  - 用 API key 驗證身分
  - 檢查狀態碼
  - 驗證型別是 `unknown` 的回應
  - 處理網路錯誤與逾時
- 設計並實作 REST API。對不正確的輸入回傳正確的狀態碼，並用測試保護。
- 用 `curl -v` 和瀏覽器開發者工具的 Network 面板，看實際送出與收到的 HTTP 內容。

非目標：以下主題不放進這次的範圍。

| 主題                         | 理由                                                                       |
| ---------------------------- | -------------------------------------------------------------------------- |
| 自己的 API 做登入與權限      | `ROADMAP.md` 第四階段已經列了，需要先會資料表之間的關聯                    |
| CORS                         | 第二階段用網頁呼叫 API 時才會碰到。只在 `ROADMAP.md` 第二階段加一行提醒    |
| OpenAPI 規格檔               | 一張端點表就足夠，工具鏈要裝套件，不符合課程規則                           |
| API 版本管理                 | 一個人的專案碰不到這個需求                                                 |
| GraphQL、WebSocket 實作      | 只在 Day 13 點名，讓學員知道 REST 不是唯一的做法                           |
| 自動測試呼叫網路上真實的 API | 測試不能依賴網路。只放在 Day 14 的延伸挑戰，讓學員自己試，不寫測試         |

反目標：發生以下任何一項，就算功能正常也算失敗。

- 任何一天的必修內容超過約 60 分鐘。
- 用到還沒教過的觀念，卻沒有註明「先照抄，Day NN 會解釋」。
- 任何範例或測試依賴網路連線，或依賴學員先建立 `.env` 才能跑。
- API key 或任何機密資料進入 git。
- Day 17（原本的 Day 14）的教學內容被改動。只允許改以下幾類：
  - 編號、週次
  - 「兩週」改成「三週」的字樣
  - 引用其他天的編號
  - 成果驗收清單補上 API 相關的項目
- `bun run verify`、`bun run site:build`、`bun site/check-scenes.ts` 任何一項失敗，或課文裡的動畫連結失效。

## 3. 限制

- `docs/lesson-authoring-guide.md` 全文都適用，包括 README 固定段落、每課至少 2 張 Mermaid 圖、每課 2 個必修練習加 1 個加練練習、第 10 節的驗證指令。
- 只能用 Bun 內建功能與 `node:` 模組，不能安裝套件。會用到的 API 有 `fetch`、`Bun.serve`、`Bun.env`、`URL`、`URLSearchParams`、`AbortSignal.timeout`、`Response.json`。行為以 `node_modules/bun-types/` 為準。動工前要先確認：
  - `AbortSignal.timeout` 搭配 `fetch` 的行為
  - Bun 自動載入 `.env` 的規則
- 網站與本機學習模式靠兩個格式辨識課程：
  - 資料夾名稱要符合 `^day-\d\d-`
  - README 第一行要是 `# Day N — 主題`
- 學習模式只允許寫入 `exercises/*.ts`，規則在 `site/src/study-api.ts`，這次不修改。
- 動畫連結是網站的絕對網址，例如 `…/day-13/#anim-day13-http-request`。改編號後，連結的 slug 和場景 id 都要跟著更新。

## 4. 做法

考慮過三種做法：

| 做法                                          | 優點                                                                 | 代價                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **A. 改編號（採用）**                         | 新的 Day 13–16，原本的 Day 14 改成 Day 17。只要搬一個既有資料夾、更新引用，網站的課程辨識規則不用改 | 課程從 14 天、兩週變成 17 天、三週。瀏覽器裡已勾選的進度會錯位一格（學員目前沒有勾選任何一天，可以接受） |
| B. 子編號（13a–13d）                          | 保留「兩週 14 天」的說法                                             | `site/build.ts`、學習模式的路徑白名單、slug、標題格式都要支援非整數編號，牽動安全規則和測試，風險高 |
| C. 另開 API 副線（像 `leetcode/`）            | 主線完全不動                                                         | 「API 是什麼」排在學完 HTTP API 之後，順序顛倒。也不符合學員選的「拆細 Day 13」                               |

採用 A，這是 Claude 的決定。

## 5. 新課綱

週次依主題分組，所以每週不一定是 7 天（Claude 的判斷）：

- 第 1 週：Day 01–07，維持不變。
- 第 2 週：Day 08–12，「物件導向與資料持久化」。
- 第 3 週：Day 13–17，「API 開發與總複習」。

| Day | 資料夾                             | 標題                                | `examples/todo/` 的進度                                                                                                                     |
| --- | ---------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 13  | `day-13-what-is-an-api`            | API 是什麼與 HTTP 基礎              | 沿用 Day 12 的檔案，不加程式。課文寫出 Todo API 的端點表，強調「先定約定，再實作」                                                         |
| 14  | `day-14-calling-apis`              | 呼叫 API：用 `fetch` 當 client      | 沿用 Day 12 的檔案，不加程式。練習對象是本機的假天氣 API                                                                                   |
| 15  | `day-15-crud-http-api`             | CRUD（三）：HTTP API                | 新增 `http-api.ts`，五個端點都能處理正確的輸入。`TodoService` 加上 `get` 與 `reopen`                                                        |
| 16  | `day-16-reliable-api`              | 可靠的 API：驗證、錯誤與測試        | `http-api.ts` 補上錯誤對應與 `http-api.test.ts`。完成後的程式和目前 `day-13-crud-http-api/examples/todo/` 的 `http-api.ts` 內容相同 |
| 17  | `day-17-ts-conventions-2-capstone` | TypeScript 設計規範（二）＋總複習   | 不變                                                                                                                                        |

資料夾的搬法：

- `git mv day-13-crud-http-api day-15-crud-http-api`，保留伺服器相關內容的 git 歷史，再把多出來的內容分給 Day 13 和 Day 16。
- `git mv day-14-ts-conventions-2-capstone day-17-ts-conventions-2-capstone`。
- Day 13、14、16 是新建的資料夾。

### Day 13 — API 是什麼與 HTTP 基礎

- API 是「使用一段程式的約定」：使用的人只需要知道給什麼、會得到什麼，不需要知道內部怎麼做。
- 你已經用過三種 API：函式簽名（Day 03）、`TodoRepository` 介面（Day 09）、Bun 內建 API（Day 11、12）。Web API 是第四種，約定透過網路傳遞。
- API 能做的三類事情。webhook 只教觀念。
- 從目前 Day 13 搬過來的內容：
  - 觀念 1：client 與 server、URL 的組成
  - 觀念 2：request 與 response 的結構、標頭
  - 觀念 3：HTTP 方法、REST、CRUD 對照表
  - 觀念 4：狀態碼。狀態碼表補上 401、403、429。
- 用 `curl -v` 看原始的 HTTP 內容。另外說明瀏覽器開發者工具的 Network 面板，這部分只有文字說明。
- 一段「REST 不是唯一的做法」：點名 GraphQL、WebSocket，並說明無狀態（stateless）。
- Todo 進度：寫出 Todo API 的端點表，也就是撰寫規範第 8 節原本 Day 13 的那張表。
- 練習：目前的 `01-http-vocabulary` 搬到這一天。另外 1 個必修、1 個加練由實作者設計。

### Day 14 — 呼叫 API：用 `fetch` 當 client

- 讀懂 API 文件：課文附上假天氣 API 的文件，包括端點、參數、回應範例、錯誤碼、速率限制。學員照著文件呼叫。
- 用 `URL` 與 `URLSearchParams` 組出 query string。
- `fetch` 的使用方式：
  - 設定 method 與標頭
  - 用 `response.ok` 與 `response.status` 判斷成功或失敗
  - 讀出 JSON 後，當成 `unknown` 檢查過再使用
- 網路錯誤和 HTTP 錯誤的差別：
  - 網路錯誤會 `throw`
  - HTTP 錯誤會照常收到 `Response`，要自己檢查狀態碼
- 用 `AbortSignal.timeout` 設定逾時。
- API key（必修，因為跟安全有關）：
  - key 放在標頭裡送出
  - 存在專案根目錄的 `.env`，用 `Bun.env` 讀取
  - `.gitignore` 已經排除 `.env`，說明為什麼絕對不能 commit
  - 說明 `.env.example` 的慣例：commit 一份只有變數名稱、沒有值的範本
- 加練：分頁讀取、失敗時用固定次數重試。
- 延伸挑戰：自己找一個免 key 的真實公開 API 試試看。這題不寫測試。

假天氣 API 的需求：

- 這是課程提供的本機 server，學員只需要閱讀、不需要修改。不能放在 `exercises/` 裡，因為學習模式可以寫入那個資料夾。範例和測試都用 `port: 0` 自己啟動它。
- 必須包含以下行為：
  - 需要 API key 的端點，例如 `GET /weather?city=…`
  - 沒帶 key 或 key 錯誤時回 401
  - 用免費方案的 key 呼叫付費功能時回 403
  - 找不到城市時回 404
  - 同一個 key 在短時間內呼叫太多次時回 429
  - 一個會分頁的列表端點
  - 一個可以控制回應延遲的方式，用來練習逾時
- 範例不需要學員先建立 `.env` 就能跑完：
  - 範例自己啟動假 API、自己決定示範用的 key
  - 講解 `Bun.env` 的範例在找不到 key 時印出清楚的提示，然後正常結束

### Day 15 — CRUD（三）：HTTP API

- 從目前 Day 13 搬過來的內容：
  - 觀念 5：`Bun.serve` 與 `routes`
  - 觀念 6：request body 的型別是 `unknown`，要先檢查再使用
  - 觀念 8：HTTP 層加進分層架構
- 新增冪等性（idempotency）：
  - 同一個 request 送一次和送兩次，結果有沒有不同
  - `PUT` 與 `PATCH` 的差別
  - 為什麼這決定了網路斷線時能不能安全重試
- 結束時的狀態（Claude 的判斷）：Day 15 完全不做錯誤處理，`Bun.serve` 不設 `error` 選項。
  - 合法的輸入可以正確完成 CRUD。
  - 以下錯誤目前都由 Bun 預設回 500：
    - `parseNewTodoBody`、`parseTodoChangesBody`、`parseId`、`parseFilter` 丟出的 `ValidationError`
    - `Todo` 與 `TodoService` 丟出的錯誤
    - JSON 格式錯誤時 `request.json()` 丟出的錯誤
  - 檢查 body 的函式在 Day 15 就要寫，因為 body 的型別是 `unknown`，不檢查無法通過型別檢查。
  - 課文最後要明講兩件事：這些錯誤其實是 client 的問題，不該回 500；「這個 500 明天修」。
  - 這樣 Day 16 的主線很單純：所有錯誤都是 500，改成依種類回 400、404、500。
  - 實作前先確認 Bun 在沒有 `error` 選項時，500 回應的實際內容（開發模式可能是錯誤頁面），並寫進課文。
- Day 15 的 `http-api.ts` 匯出這些名稱，之後的天數不可以改名：
  - 型別 `NewTodoBody`、`TodoChangesBody`
  - 函式 `parseNewTodoBody`、`parseTodoChangesBody`、`parseId`、`parseFilter`、`startTodoApi`
  - 內部函式 `readJsonBody` 在 Day 15 只做 `await request.json()`，回傳 `unknown`。
- 範例：目前的 `01-first-server`、`02-request-anatomy`、`03-validate-body`、`04-todo-api-demo`，依需要改寫。
- 練習：目前的 `02-notes-api` 依當天的範圍調整。

### Day 16 — 可靠的 API：驗證、錯誤與測試

- 從目前 Day 13 搬過來的內容：
  - 觀念 7：把錯誤對應到狀態碼。`ValidationError` 和格式錯誤的 JSON 回 400，`TodoNotFoundError` 回 404，其他錯誤回 500。
  - 觀念 9：用 `port: 0` 搭配 `fetch` 測試，用 `curl` 手動操作。
- 統一的錯誤格式 `{ "error": string }`。
- 程式從 Day 15 加上的部分：
  - `errorResponse`、`toErrorResponse`
  - `Bun.serve` 的 `error` 選項
  - `readJsonBody` 加上 `try`／`catch`，JSON 格式錯誤時改丟 `ValidationError`
- 練習：一個錯誤處理題、一個 API 測試題。目前的 `03-todo-client` 當作加練。
- API 測試題的形式（Claude 的判斷）：學員不寫自己的 `.test.ts`。
  - 學員在 `exercises/NN-*.ts` 裡寫檢查函式，用 `fetch` 送 request，再用 `expect` 判斷結果。
  - 課程提供的測試把這些函式拿去跑三種 server：一個正確的 server，以及幾個故意寫壞的 server。
  - 正確的 server 要全部通過，寫壞的 server 要被抓出來。
  - 原因有兩個：
    - 學員還沒寫完的 `.test.ts` 會讓 `SOLUTIONS=1 bun test` 失敗，連帶讓 `bun run verify` 和網站部署失敗。
    - 學習模式不允許寫入 `*.test.ts`，而這次不修改學習模式。
  - 課文另外帶學員讀 `examples/todo/http-api.test.ts`，看完整的 `bun:test` 測試怎麼寫。
- 範例：目前的 `05-todo-server`。

## 6. 其他要同步更新的地方

| 檔案                                        | 改什麼                                                                                                                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                 | 開頭的「兩週」改成「三週（17 天）」。目標 1 改成「CRUD 與 API」，並寫出會呼叫別人的 API。課綱改成三週三張表。專案檔案表裡 ROADMAP 的說明文字也要改 |
| `ROADMAP.md`                                | 「兩週」改成「三週」。「Day 13 的 Todo API」改成 Day 16。第二階段加一行 CORS 提醒                                                                                           |
| `CLAUDE.md`                                 | 「兩週」改成「三週」                                                                                                                                                         |
| `docs/lesson-authoring-guide.md`            | 第 1 節的週數。第 8 節拆成 Day 13–16 的規格，原 Day 14 改成 Day 17，檔案表的 `http-api.ts` 改成「Day 15 起」。第 9 節已教內容表補上 Day 13–17                               |
| `site/build.ts`                             | 週次計算：Day 1–7 是第 1 週，8–12 是第 2 週，13 以後是第 3 週                                                                                                                |
| `site/src/templates.ts`                     | `week` 型別加上 `3`，週次列表、週標題與說明、首頁和 meta 裡的「兩週」字樣                                                                                                   |
| 「Day 14 會解釋」（泛型）                   | 改成「Day 17 會解釋」，出現在 `day-03`、`day-11`、`day-12`、`leetcode/0001`、`leetcode/0217` 的 README                                                                       |
| `day-05-crud-in-memory/README.md`           | 「HTTP API（Day 13）」改成 Day 15                                                                                                                                            |
| `day-11`、`day-12` 的 README                | 第一次出現「API」的地方，補一句「API 這個詞 Day 13 會解釋」。Day 12 的「下一課」改連到新的 Day 13                                                                            |
| `day-17` 的 README 與程式註解               | 週次、「兩週」字樣、架構圖上標的天數（`http-api.ts` 改成 Day 15）、對其他天的引用。成果驗收清單補上 API 項目                                                                 |
| 動畫場景                                    | `day13-http-request` 改名為 `day16-http-request`，放在 Day 16。`day14-result-narrowing` 改名為 `day17-result-narrowing`。課文裡的連結一起更新                                 |
| 新的動畫場景                                | Day 13、14、15 各新增一個，維持每一課都有一個 ▶ 動畫演示。內容由實作者設計，建議 Day 14 演示 `fetch` 的生命週期，Day 15 演示路由比對                                      |

不改的地方（Claude 的判斷）：`day-01` 練習裡的 `describeCourse("TypeScript 入門", 14)` 只是字串格式化的例子，並不是在描述這門課的長度，所以保留原樣。

## 7. 驗證

- 每一個新增或改過的課程資料夾，都跑 `docs/lesson-authoring-guide.md` 第 10 節的指令。
- 逐一執行每個範例，確認輸出與課文一致。
- 每張新增或改過的 Mermaid 圖都要能轉圖。
- 執行 `bun site/check-scenes.ts` 和 `bun run site:build`，確認所有動畫標記都對得上。
- 最後執行 `bun run verify`，必須全部通過。
- 開啟網站確認三件事：首頁顯示三週課綱，Day 13–17 的頁面都存在，舊的 day-13 與 day-14 動畫連結都已經更新。

## 8. 進行方式

- 在功能分支 `feat/api-unit` 上做，每完成一個任務就 commit。
- push 到 `main` 會觸發網站部署，所以 push 前要先問學員。
- 建議順序：
  1. 改編號：搬資料夾、更新引用、改網站的週次。全部驗證通過後再進行下一步。
  2. 用目前 Day 13 的內容做出 Day 15、Day 16。
  3. 新寫 Day 13。
  4. 新寫 Day 14。
  5. 新增動畫場景。
  6. 更新撰寫規範、README、ROADMAP。

## 9. 留給實作者決定的部分

- 每一天的練習題目（必修與加練）要怎麼設計。前提是覆蓋當天的每一個重點，難度由淺入深。
- 範例檔的拆法、Mermaid 圖的內容。
- 假天氣 API 的 JSON 格式、路徑名稱、放在哪個資料夾。
- 新動畫場景的內容。
- 課文的用字。前提是符合撰寫規範第 5 節。
