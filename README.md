# TypeScript 工程師基礎課程

從零開始的軟體工程入門課程。先用一週認識電腦怎麼運作（電腦科學第 0 週，不用寫程式），再用三週（17 天）、每天 1–3 小時，學會三件事：

1. **CRUD 與 API**：資料的新增、讀取、更新、刪除，從記憶體、檔案、資料庫一路做到 HTTP API，也學會呼叫別人的 API。
2. **物件導向**：類別、封裝、介面、多型、繼承與組合、分層架構。
3. **TypeScript 設計規範**：型別系統怎麼用、程式怎麼命名與排版、工具怎麼把關。

每一天都包含範例程式、運作圖解、逐步解說，以及附自動檢查的練習題。

**課程網站：<https://vincentlin0619.github.io/ts-engineer-bootcamp/>**

網站和這個 repo 是同一份課文。差別在於網站上的每一課都有程式執行動畫：程式一步一步跑，畫面上同時顯示變數、call stack、記憶體怎麼變化。播放到一半還會停下來，讓你先猜下一步的結果。課文裡以「▶ 動畫演示」開頭的連結，就是連到網站上對應的動畫。

這三週是第一階段。學完之後的方向見 [`ROADMAP.md`](ROADMAP.md)。

## 開始之前

需要安裝 [Bun](https://bun.com)（本課程以 1.4 版撰寫）。沒用過終端機的話，先讀 [CS 06 — 工程師的工具](cs/06-engineer-tools/README.md)，它一步一步帶你裝好 Bun、VS Code 和 git，打開這門課。

裝好 Bun 後，在專案根目錄執行一次：

```bash
bun install
```

## 課綱

整個課程圍繞同一個 Todo App。它從 Day 05 的幾個函式開始，每天多學一個觀念就演進一步，最後成為有資料庫、有 HTTP API 的分層架構程式。

### 第 0 週：電腦科學基礎（Day 01 之前）

還沒寫過程式的話，先讀這幾課。每課 40–60 分鐘，不用寫程式；最後一課帶你裝好工具、打開 Day 01。

| 完成 | 課                                                      | 主題               |
| ---- | ------------------------------------------------------- | ------------------ |
| ☐    | [CS 00](cs/00-where-computers-come-from/README.md)      | 電腦從哪裡來       |
| ☐    | [CS 01](cs/01-zeros-and-ones/README.md)                 | 0 與 1             |
| ☐    | [CS 02](cs/02-numbers-and-text/README.md)               | 數字與文字在電腦裡 |
| ☐    | [CS 03](cs/03-boolean-logic/README.md)                  | 布林邏輯           |
| ☐    | [CS 04](cs/04-how-computers-run-programs/README.md)     | 電腦怎麼執行程式   |
| ☐    | [CS 05](cs/05-what-is-a-programming-language/README.md) | 程式語言是什麼     |
| ☐    | [CS 06](cs/06-engineer-tools/README.md)                 | 工程師的工具       |

### 第 1 週：TypeScript 基礎與第一版 CRUD

| 完成 | Day                                           | 主題                                             | Todo 進度               |
| ---- | --------------------------------------------- | ------------------------------------------------ | ----------------------- |
| ☐    | [01](day-01-setup-variables-types/README.md)  | 環境、變數與基本型別                             | —                       |
| ☐    | [02](day-02-type-system/README.md)            | 型別系統：物件、陣列、union、`type`／`interface` | 定義 `Todo` 型別        |
| ☐    | [03](day-03-control-flow-functions/README.md) | 流程控制與函式                                   | 第一批 Todo 輔助函式    |
| ☐    | [04](day-04-arrays-immutability/README.md)    | 陣列操作與不可變性                               | 篩選、統計 Todo         |
| ☐    | [05](day-05-crud-in-memory/README.md)         | CRUD（一）：記憶體版                             | 函式版 CRUD＋互動式 CLI |
| ☐    | [06](day-06-modules-errors-testing/README.md) | 模組、錯誤處理與測試                             | 拆成模組、加上測試      |
| ☐    | [07](day-07-ts-conventions-1/README.md)       | TypeScript 設計規範（一）＋第 1 週複習           | 依規範重構              |

### 第 2 週：物件導向與資料持久化

| 完成 | Day                                           | 主題                                 | Todo 進度             |
| ---- | --------------------------------------------- | ------------------------------------ | --------------------- |
| ☐    | [08](day-08-oop-classes/README.md)            | 物件導向（一）：類別與封裝           | `Todo` 類別           |
| ☐    | [09](day-09-oop-interfaces/README.md)         | 物件導向（二）：介面、抽象、多型     | `TodoRepository` 介面 |
| ☐    | [10](day-10-oop-composition-layers/README.md) | 物件導向（三）：繼承與組合、分層架構 | `TodoService`         |
| ☐    | [11](day-11-async-file-persistence/README.md) | 非同步與檔案持久化                   | 資料存進 JSON 檔      |
| ☐    | [12](day-12-crud-sql/README.md)               | CRUD（二）：SQL 與資料庫             | 資料存進 SQLite       |

### 第 3 週：API 開發與總複習

| 完成 | Day                                              | 主題                              | Todo 進度              |
| ---- | ------------------------------------------------ | --------------------------------- | ---------------------- |
| ☐    | [13](day-13-what-is-an-api/README.md)            | API 是什麼與 HTTP 基礎            | 寫出 Todo API 的端點表 |
| ☐    | [14](day-14-calling-apis/README.md)              | 呼叫 API：用 `fetch` 當 client    | —                      |
| ☐    | [15](day-15-crud-http-api/README.md)             | CRUD（三）：HTTP API              | REST API 的五個端點    |
| ☐    | [16](day-16-reliable-api/README.md)              | 可靠的 API：驗證、錯誤與測試      | 錯誤對應狀態碼、測試   |
| ☐    | [17](day-17-ts-conventions-2-capstone/README.md) | TypeScript 設計規範（二）＋總複習 | 成果驗收               |

完成一天就把該列的 ☐ 改成 ☑。網站首頁的課綱也可以勾選，進度只存在你的瀏覽器裡。

### 電腦科學副線

讀完某幾天的 TypeScript 課之後，接著讀對應的電腦科學課：演算法與複雜度、資料結構、程式語言原理、記憶體、並行、資料庫、網路。每一課都附「面試會怎麼問」和附測試的練習，也說明這個觀念到了 Rust 會變成什麼。課文裡的名詞都收在[名詞表](GLOSSARY.md)。

| 完成 | 課                                                 | 主題           | 建議時機    |
| ---- | -------------------------------------------------- | -------------- | ----------- |
| ☐    | [CS 07](cs/07-algorithms-and-complexity/README.md) | 演算法與複雜度 | Day 04 之後 |
| ☐    | [CS 08](cs/08-recursion/README.md)                 | 遞迴           | Day 04 之後 |
| ☐    | [CS 09](cs/09-arrays-and-linked-lists/README.md)   | 陣列與鏈結串列 | Day 04 之後 |
| ☐    | [CS 10](cs/10-hash-tables/README.md)               | 雜湊表         | Day 05 之後 |
| ☐    | [CS 11](cs/11-stacks-and-queues/README.md)         | 堆疊與佇列     | Day 06 之後 |
| ☐    | [CS 12](cs/12-sorting-and-searching/README.md)     | 排序與搜尋     | Day 07 之後 |
| ☐    | [CS 13](cs/13-how-compilers-work/README.md)        | 編譯器在做什麼 | Day 07 之後 |
| ☐    | [CS 14](cs/14-type-systems/README.md)              | 型別系統的原理 | Day 09 之後 |
| ☐    | [CS 15](cs/15-programming-paradigms/README.md)     | 程式設計典範   | Day 10 之後 |
| ☐    | [CS 16](cs/16-trees-and-graphs/README.md)          | 樹與圖         | Day 10 之後 |
| ☐    | [CS 17](cs/17-memory-management/README.md)         | 記憶體管理     | Day 11 之後 |
| ☐    | [CS 18](cs/18-concurrency/README.md)               | 並行           | Day 11 之後 |
| ☐    | [CS 19](cs/19-how-databases-work/README.md)        | 資料庫原理     | Day 12 之後 |
| ☐    | [CS 20](cs/20-networking/README.md)                | 網路           | Day 13 之後 |
| ☐    | [CS 21](cs/21-algebraic-data-types/README.md)      | 代數資料型別   | Day 17 之後 |

```bash
bun test cs/07   # 檢查某一課的練習
```

### LeetCode 副線

十題經典的 Easy 題，當作每天的加練。每一題都標著「建議在 Day NN 之後」，主線學到哪裡就做到哪裡。題目、思路、兩種解法、可以自己改輸入的動畫，以及附測試的練習，都在 [`leetcode/`](leetcode/README.md)。

```bash
bun test leetcode/0001   # 檢查某一題的練習
```

## 每天怎麼上課

每一天的資料夾結構都相同：

```text
day-05-crud-in-memory/
  README.md     當天的課文：觀念、圖解、逐步解說
  examples/     可以直接執行的範例程式
  exercises/    練習題與自動測試
  solutions/    參考解答
```

建議的流程：

1. 讀 `README.md` 的「觀念說明」，看懂每一張圖，並在網站上播放對應的動畫。
2. 照著「逐步解說」一個一個執行 `examples/` 裡的範例，對照課文理解每一行。
3. 動手改範例：改一個值、故意寫錯，觀察結果有什麼不同。
4. 做 `exercises/` 裡的練習，用測試檢查答案。
5. 勾完「自我檢查清單」，再進入下一天。

每天的內容分成兩層：

- **必修**：約 60 分鐘，一定要完成。
- **加練**：把時間補到 3 小時，有空再做。

## 常用指令

所有指令都在專案根目錄執行。

| 目的                 | 指令                                                        |
| -------------------- | ----------------------------------------------------------- |
| 執行一個範例         | `bun run day-01-setup-variables-types/examples/01-hello.ts` |
| 檢查某一天的練習     | `bun test day-01`                                           |
| 檢查型別             | `bun check`                                                 |
| 檢查程式是否符合規範 | `bun run lint`                                              |
| 自動排版             | `bun run format`                                            |
| 在本機預覽課程網站   | `bun run site:dev`，然後打開 `http://localhost:4321/`       |
| 在網頁上直接寫練習   | `bun run study`（本機學習模式，見下一節）                   |

## 練習題怎麼運作

- 練習檔裡標著 `TODO` 的地方就是要你完成的地方。
- 還沒作答時，`bun test day-NN` 會顯示 fail，這是正常的。把題目完成後，測試會變成 pass。
- 卡住超過 15 分鐘再看 `solutions/`。看完把解答關掉，自己重寫一次。
- 想確認參考解答本身是正確的，可以執行 `SOLUTIONS=1 bun test day-NN`。

## 本機學習模式：在網頁上直接寫練習

```bash
bun run study
```

這個指令會建置網站、在你的電腦上啟動 `http://127.0.0.1:4322/`，並自動用瀏覽器打開。終端機會印出一個帶有 `?token=` 的網址，它含有只在這次啟動有效的密碼：如果瀏覽器沒有自動打開，或你換了一個瀏覽器，請複製這個網址開啟。每一課與每一題 LeetCode 的「練習」段落會出現編輯器：

- **中文題目說明**：每個練習的編輯器，就在那個練習的中文說明正下方。檔案裡的英文註解講的是同一件事。
- **自動存檔**：停止打字約一秒後，內容直接寫回 `exercises/` 裡的檔案。VS Code 與 git 看到的是同一份。
- **型別檢查**：存檔後自動執行 `bun check`，型別錯誤以紅色波浪線標在對應的行，點下方的錯誤可以跳到那一行。
- **執行測試**：按「執行測試」或 <kbd>⌘↵</kbd>，跑這個練習的測試，逐條顯示通過或失敗的原因。
- **自動勾選進度**：一課的必修練習測試全部通過後，首頁課綱會自動把那一課勾成完成。加練的練習不影響。
- **還原成題目**：把檔案換回最初的題目版本，可以用 <kbd>⌘Z</kbd> 復原。
- **和 VS Code 一起用**：在 VS Code 改了檔案，切回網頁時會自動同步；兩邊都有未存的修改時，網頁會讓你選擇要保留哪一個版本，不會直接覆蓋。

按 <kbd>Ctrl</kbd>+<kbd>C</kbd> 結束。公開網站上沒有編輯器，因為它沒有伺服器可以寫檔。

安全上，這個本機伺服器只接受來自你自己電腦的連線，而且必須先用終端機印出的網址開啟，同一台電腦上的其他程式無法直接使用它。它只能讀寫已存在的練習檔，不能動測試、解答或其他檔案。

## 專案裡的其他檔案

| 檔案                                                                     | 用途                                         |
| ------------------------------------------------------------------------ | -------------------------------------------- |
| [`ROADMAP.md`](ROADMAP.md)                                               | 三週之後的學習路線                           |
| [`cs/`](cs/README.md)                                                    | 電腦科學第 0 週與副線                        |
| [`GLOSSARY.md`](GLOSSARY.md)                                             | 名詞表                                       |
| [`docs/cs-authoring-guide.md`](docs/cs-authoring-guide.md)               | 電腦科學副線的撰寫規範                       |
| [`leetcode/`](leetcode/README.md)                                        | LeetCode 副線的十道題目                      |
| [`docs/lesson-authoring-guide.md`](docs/lesson-authoring-guide.md)       | 課程撰寫規範，新增課程時使用                 |
| [`docs/animation-authoring-guide.md`](docs/animation-authoring-guide.md) | 網站動畫的撰寫規範                           |
| [`docs/leetcode-authoring-guide.md`](docs/leetcode-authoring-guide.md)   | LeetCode 副線的撰寫規範                      |
| `site/`                                                                  | 課程網站的產生程式與動畫播放器               |
| `tsconfig.json`                                                          | TypeScript 的嚴格度設定，Day 07 會逐項說明   |
| `biome.json`                                                             | 程式規範檢查工具 Biome 的設定，Day 07 會說明 |
| `support/`                                                               | 練習題測試共用的輔助程式                     |
