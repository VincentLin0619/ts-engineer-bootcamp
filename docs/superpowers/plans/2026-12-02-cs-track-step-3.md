# Day 01–03 白話改寫 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用學員認可的第 0 週口吻改寫 Day 01–03 的 README，讓只讀過第 0 週、從沒寫過程式的人讀得懂，並把每個觀念接回第 0 週學過的東西。

**Architecture:** 只改三天的 `README.md` 文字與 `GLOSSARY.md`，外加撰寫規範第 1 節的一句說明。範例、練習、測試、解答的程式都不動，所以測試結果不變；README 的固定段落、標題、動畫標記行、練習與函式名稱都照舊。

**Tech Stack:** Markdown、Mermaid、既有的 `site/` 建置。

**Spec:** `docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`（動工順序第 3 段）；白話規則在 `docs/lesson-authoring-guide.md` 第 5 節；口吻參考 `cs/00`–`cs/06`。

## Global Constraints

- 精準修改：只改需要白話化的句子與段落，不整份重寫；固定段落順序與標題依撰寫規範第 3 節，不加新的 `##` 段落。
- 每個新名詞第一次出現：先一句白話或生活比喻，再給正式名稱與英文；同時加進 `GLOSSARY.md`（新增三組：「變數與基本型別」「型別系統」「流程控制與函式」，`首次出現：[Day NN](day-NN-…/README.md)`）。第 0 週已收的名詞不重複新增，改成連回那一課。
- 接回第 0 週：Day 01 接 CS 02（型別、浮點數）、CS 05（`bun run`／`bun check` 兩條路、靜態型別）、CS 06（終端機、課程資料夾）；Day 02 接 CS 02、CS 04（索引從 0 開始、位址）；Day 03 接 CS 03（AND／OR／NOT、短路求值、De Morgan）、CS 04（跳轉做出判斷與重複）、CS 05（演算法）、CS 06（<kbd>Ctrl</kbd>+<kbd>C</kbd>）。
- 不動：`examples/`、`exercises/`、`solutions/`、測試、動畫標記行（`> ▶ 動畫演示：…`）、練習裡的識別字與數值、`## 練習` 表格的檔名。
- 一個比喻用到底；不寫「顯然」「很簡單」；只用前幾天與第 0 週教過的觀念。
- 改過或新增的 Mermaid 圖：≤ 12 個節點、節點文字用雙引號、箭頭加標籤。
- `bun run verify`、`bun run site:check`、`bun run site:build` 通過；`bunx biome check .` 零訊息。

## Review Focus

- 課文描述的輸出和範例實際輸出不一致（改寫時順手改了數字或順序）。→ 每個 task 重跑當天所有範例，和「逐步解說」逐條對照。
- 練習說明的意思被改變（題目要求、數值、函式名稱），學員照新說明寫會測試失敗。→ 練習段落只改白話、不改要求；每個 task 跑 `SOLUTIONS=1 bun test day-NN`，並逐條比對練習檔的英文註解。
- 動畫標記或 Mermaid 圖在網站上對不上、畫不出來。→ `bun run site:build` 與 mermaid-cli 轉圖。
- 名詞表的解釋用到還沒教的名詞，或和第 0 週的條目重複、互相矛盾。→ 每個 task 自查，最後審查者再看一次。
- 新加的比喻和第 0 週用過的比喻衝突（例如同一個東西在兩課用不同比喻）。→ 最後審查者對照 CS 00–06。

---

### Task 1: Day 01

**Files:** Modify `day-01-setup-variables-types/README.md`、`GLOSSARY.md`

要白話化的名詞與段落：執行與型別檢查（接 CS 05 那張圖）、`console.log`、程式碼的「一行」與分號、變數（名牌比喻，對應既有的「名字指向值」圖）、宣告、指派與重新指派、關鍵字、值、`string`／`number`／`boolean`（接 CS 02 與 CS 03 的布林值）、型別標註、型別推論、樣板字串、`typeof`、型別轉換、註解 `//`、錯誤代碼、`@ts-expect-error`、camelCase、`var`、「專案根目錄」（＝CS 06 走進去的課程資料夾）、練習裡的 `export` 與函式外殼（維持「先照抄，Day NN 會解釋」）。

- [ ] **Step 1:** 改寫 README 與名詞表。
- [ ] **Step 2:** 依序 `bun run` 四個範例，輸出和「逐步解說」一致；範例 04 依課文步驟拿掉 `@ts-expect-error` 後 `bun check` 該檔的錯誤訊息和課文一致（暫存複本做，不改原檔）。
- [ ] **Step 3:** `SOLUTIONS=1 bun test day-01` 全過；改過的圖用 mermaid-cli 轉圖。
- [ ] **Step 4:** `bun fmt day-01-setup-variables-types GLOSSARY.md && bun run verify && bun run site:build`。
- [ ] **Step 5: Commit**

### Task 2: Day 02

**Files:** Modify `day-02-type-system/README.md`、`GLOSSARY.md`

要白話化的名詞與段落：物件與屬性（表單與欄位的比喻）、物件型別、型別別名、PascalCase、介面（今天只認得）、union（「或」，接 CS 03 的 OR）、literal type（選擇題的選項）、`undefined` 與 `null`（沒填 vs. 填了「無」）、選用屬性（選填欄位）、型別縮小（先確認再用）、`===`／`!==`（今天先記「等於／不等於」）、陣列（一排有編號的格子，索引從 0 開始，接 CS 04 的位址）、索引、元素、`.length`、`[]`、大括號區塊。

- [ ] **Step 1:** 改寫 README 與名詞表。
- [ ] **Step 2:** 依序 `bun run` 五個範例，輸出和「逐步解說」一致；課文列出的錯誤代碼（`TS2741`、`TS2322`、`TS2551`、`TS18048`）在暫存複本上照步驟拿掉 `//` 後實際出現。
- [ ] **Step 3:** `SOLUTIONS=1 bun test day-02` 全過；改過的圖用 mermaid-cli 轉圖。
- [ ] **Step 4:** `bun fmt day-02-type-system GLOSSARY.md && bun run verify && bun run site:build`。
- [ ] **Step 5: Commit**

### Task 3: Day 03

**Files:** Modify `day-03-control-flow-functions/README.md`、`GLOSSARY.md`

要白話化的名詞與段落：流程控制（接 CS 04：判斷與重複都是跳轉）、`if`／`else`／`else if`、比較運算、邏輯運算（`&&`／`||`／`!` 就是 CS 03 的 AND／OR／NOT，補一句短路求值）、運算子、三元運算、`switch`／`case`／`break`／`default`、迴圈與三種寫法、計數器、`i++`、`+=`、`push`、無窮迴圈（接 CS 06 的 <kbd>Ctrl</kbd>+<kbd>C</kbd>）、函式（果汁機比喻：放進材料、按下去、拿到果汁）、參數、回傳值、呼叫、`void`、運算式、箭頭函式、預設參數、作用域（房間比喻：裡面看得到外面）、call stack（疊盤子）、`at ...` 那幾行。

- [ ] **Step 1:** 改寫 README 與名詞表。
- [ ] **Step 2:** 依序 `bun run` 五個範例，輸出和「逐步解說」一致（含步驟 4 的縮排輸出）；`TS2678`、`TS2304` 在暫存複本上實際出現。
- [ ] **Step 3:** `SOLUTIONS=1 bun test day-03` 全過；改過的圖用 mermaid-cli 轉圖。
- [ ] **Step 4:** `bun fmt day-03-control-flow-functions GLOSSARY.md && bun run verify && bun run site:build`。
- [ ] **Step 5: Commit**

### Task 4: 收尾

**Files:** Modify `docs/lesson-authoring-guide.md` 第 1 節（「Day 01–03 寫於這個設定之前……」改成「Day 01–03 已依第 5 節改寫；Day 04–17 之後一週一週改寫」）

- [ ] **Step 1:** 改撰寫規範；`bun run verify && bun run site:check && bun run site:build` 全過。
- [ ] **Step 2:** 瀏覽器在 390px 與 1280px 打開 Day 01–03：無左右捲動、圖與動畫正常。
- [ ] **Step 3:** 全分支審查（新的審查者），依結果修正。
- [ ] **Step 4:** 推送 `docs/day01-03-plain`，開 PR，base 是 `docs/cs-week0-part2`（PR #10）。不合併，等學員說「合併」。
