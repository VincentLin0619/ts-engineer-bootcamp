# 電腦科學副線第 1 批（CS 07–09）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 寫出副線前三課 CS 07–09（都標「建議在 Day 04 之後」），第一次加入附測試的練習，並讓本機學習模式認得 `cs/` 的練習檔。

**Architecture:** 內容工作為主。網站已認得 `cs/`，Day 04 頁面會依引言行自動列出「讀完之後」的副線課。程式只改兩處：`tsconfig.json` 的 `include` 加上 `cs/**/*.ts`，`site/src/study-api.ts` 的練習路徑白名單加上 `cs/NN-slug/exercises/`（同步更新測試）。練習沿用課程撰寫規範第 7 節：`exercises/` 題目＋測試、`solutions/` 參考解答、`support/load-exercise.ts` 切換。

**Tech Stack:** Markdown、Mermaid、TypeScript、`bun:test`。

**Spec:** `docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`（動工順序第 4 段、課程清單 CS 07–09）

## Global Constraints

- 段落、標題、引言行、白話規則、名詞表格式依 `docs/cs-authoring-guide.md`；口吻比照已上線的 CS 00–06 與 Day 01–03（學員已認可）。
- 引言行「電腦科學副線｜建議在 Day 04 之後｜約 N 分鐘」，N 在 30–60。
- 學員只會第 0 週與 Day 01–04 的內容（撰寫規範第 9 節）。課文與練習不可用 `Map`、`Set`、`class`、`try`／`catch`、`??`、`continue`、`.entries()`、`Array.isArray` 這類還沒教的寫法；用索引取值時用 `if (x !== undefined)` 縮小型別（Day 02 教過）。
- 每課 2 個必修＋1 個加練練習；README「練習」段落有中文題目說明，與英文註解一字不差地對應要求。
- 測試不量時間（避免不穩定）；要看「步驟數」時，由函式回傳步驟數，測試比對確切數字。
- 每課至少 2 張 Mermaid 圖，每張 ≤ 12 個節點，節點文字用雙引號，箭頭加標籤。
- 課文裡的每段程式都要實際執行過，輸出與課文一致；數值（步驟數、log₂ 結果）實際算過。
- 不改 Day 01–17 課文；不加任何套件。
- `bun run verify`、`bun run site:check`、`bun run site:build` 通過；`bunx biome check .` 零訊息；`bun test cs/NN` 未作答必須失敗。

## Review Focus

- 練習與測試只用到學員已學的語法；`noUncheckedIndexedAccess` 下的索引取值在題目說明裡有提示。
- 「步驟數」的定義在題目裡寫得清楚到只有一種解讀，測試的期望值與定義一致。
- 本機學習模式在 `cs/07-…` 頁面能出現編輯器、存檔、跑測試（`bun run study` 實測一次）。
- Day 04 頁面的「讀完之後」列出 CS 07–09；手機寬度 390px 不左右捲動。
- 名詞表的解釋不引用還沒教的名詞。

---

### Task 1: 讓工具認得 `cs/` 的練習

**Files:**

- Modify: `tsconfig.json`（`include` 加 `"cs/**/*.ts"`）
- Modify: `site/src/study-api.ts`（`EXERCISE_PATH` 加 `cs\/\d{2}-[a-z0-9-]+`）
- Modify: `site/src/study-api.test.ts`（`cs/` 練習檔可開、`cs/` 的測試檔與解答不可開）

- [ ] **Step 1:** 先在測試加上 `cs/` 的案例，`bun test site/src/study-api.test.ts` 預期失敗。
- [ ] **Step 2:** 改白名單，再跑一次預期通過。
- [ ] **Step 3:** `bun run verify`，預期通過。
- [ ] **Step 4: Commit**

### Task 2: CS 07 演算法與複雜度

**Files:**

- Create: `cs/07-algorithms-and-complexity/README.md`（約 50 分鐘）
- Create: `cs/07-algorithms-and-complexity/exercises/01-count-steps.ts`、`.test.ts`；`02-big-o.ts`、`.test.ts`；`03-running-sum.ts`、`.test.ts`
- Create: `cs/07-algorithms-and-complexity/solutions/` 三個同名檔
- Modify: `GLOSSARY.md`（新增「演算法與資料結構」分組）

比喻一路用「在書架找書」：一本一本看（O(n)）、直接看第一格（O(1)）、每次翻一半的字典（O(log n)）、每本都和其他每本比一次（O(n²)）。

1. 數步驟：不量秒數，因為每台電腦快慢不同；數「基本動作做幾次」。
2. 成長速度：資料變成 10 倍，步驟變幾倍；只留下長得最快的那一項，常數不計。
3. 四種常見的 Big-O，各配一段 Day 03／04 寫得出來的程式。
4. 最好、最壞情況；面試時預設講最壞情況。
5. 空間複雜度：額外用了多少記憶體。
6. 同一個答案、不同做法：LeetCode 1480 的累加，從 O(n²) 改成 O(n)。

練習：01 用計步器回傳步驟數（線性加總、兩兩配對、一直折半）；02 判斷程式片段的 Big-O、估算資料變大時步驟變幾倍；03（加練）兩種累加寫法，回傳結果與步驟數。這門課裡哪裡出現過：Day 03 迴圈、Day 04 `find`／`map`／`filter`、LeetCode 0001 兩種解法的複雜度表。學術背景：Bachmann（1894）與 Landau 的 O 符號、Knuth 1976 年把它推廣到演算法分析、Hartmanis 與 Stearns 1965 年的計算複雜度論文。

- [ ] **Step 1:** 寫練習、測試、解答；`SOLUTIONS=1 bun test cs/07` 全過，`bun test cs/07` 失敗。
- [ ] **Step 2:** 寫 README 與名詞；課文程式片段在 scratchpad 實際執行。
- [ ] **Step 3:** 驗證 Mermaid 能轉圖。
- [ ] **Step 4:** 事實查核：步驟數、log₂、年份與人名。
- [ ] **Step 5:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:build`，預期通過。
- [ ] **Step 6: Commit**

### Task 3: CS 08 遞迴

**Files:**

- Create: `cs/08-recursion/README.md`（約 50 分鐘）、`exercises/`、`solutions/`（01-recursion-basics、02-folder-tree、03-fibonacci）
- Modify: `GLOSSARY.md`

比喻：俄羅斯娃娃（打開一個，裡面是小一號的同一種娃娃，打開到最小那個就停）。資料夾樹接回 CS 04。

1. 遞迴是什麼：函式呼叫自己，每次處理小一號的問題。
2. 兩個必要條件：基底情況（最小的娃娃）與往基底靠近的那一步。
3. 遞迴與 call stack：接回 Day 03 的盤子比喻；每一層都在等下一層回傳。
4. 沒有基底情況會怎樣：stack overflow，實際印出 Bun 的錯誤訊息。
5. 遞迴適合「形狀本身就是一層包一層」的資料：資料夾樹。
6. 數學歸納法：骨牌，證明遞迴為什麼一定對。
7. 遞迴的代價：費波那契數列天真寫法的呼叫次數爆炸，改成迴圈。

練習：01 階乘、加總到 n、倒數陣列、次方，都用遞迴；02 資料夾樹的總大小、檔案數、最深層數；03（加練）費波那契的遞迴版、呼叫次數、迴圈版。到了 Rust：遞迴寫法一樣，Rust 也有 stack overflow；Rust 的 `enum` 樹狀資料要用 `Box`（R17 預告）。學術背景：Peano 1889 年用遞迴定義自然數、Gödel 與 Kleene 的遞迴函數、McCarthy 1960 年的 LISP 讓遞迴成為程式語言的基本功能。

- [ ] **Step 1–6:** 同 Task 2（檢查指令換成 `cs/08`），另外實際觸發一次 stack overflow，把錯誤訊息照實寫進課文。

### Task 4: CS 09 陣列與鏈結串列

**Files:**

- Create: `cs/09-arrays-and-linked-lists/README.md`（約 50 分鐘）、`exercises/`、`solutions/`（01-array-shifts、02-linked-list、03-reverse-list）
- Modify: `GLOSSARY.md`

比喻：陣列是電影院同一排連號的座位；鏈結串列是尋寶遊戲，每張紙條寫著下一張藏在哪裡。

1. 陣列在記憶體裡連續存放：知道第 0 格的位址就能算出第 i 格（接回 CS 04 的位址），所以用索引取值是 O(1)。
2. 在中間插入或刪除：後面每一格都要搬，O(n)；`push` 加在最後通常是 O(1)，`[x, ...list]` 加在最前面是 O(n)。
3. 鏈結串列：節點裝「值」與「下一個節點的參考」；接回 Day 04 的值與參考。
4. 鏈結串列的代價：取第 i 個要從頭走，O(n)；已經站在某個節點時插入是 O(1)。
5. 兩者比較表，以及實務上幾乎都用陣列的原因（快取、記憶體連續）。

練習：01 模擬插入與刪除，回傳搬動次數；02 鏈結串列的建立、轉回陣列、取第 i 個、加在最前面、長度；03（加練）反轉鏈結串列。到了 Rust：`Vec` 是陣列、`Option<Box<Node>>` 寫鏈結串列，以及為什麼 Rust 寫鏈結串列特別難（所有權預告）。學術背景：Newell、Shaw、Simon 1955–56 年為 IPL 發明鏈結串列。下一課：CS 10 雜湊表在 Day 05 之後；這一課連回主線 Day 05。

- [ ] **Step 1–6:** 同 Task 2（檢查指令換成 `cs/09`）。

### Task 5: 入口文件與網站檢查

**Files:**

- Modify: `README.md`（「電腦科學副線」加表格列出 CS 07–09 與建議時機）
- Modify: `leetcode/README.md`（「複雜度」相關說明旁加一句指向 CS 07，若有自然的位置）

- [ ] **Step 1:** 改上述檔案。
- [ ] **Step 2:** `bun run site:build`；確認 `site/dist/day-04/index.html` 的「讀完之後」有 CS 07–09 三個連結，CS 頁面練習連結帶 `data-exercise`。
- [ ] **Step 3:** `bun run study` 實測：CS 07 頁面出現編輯器，執行測試有結果。
- [ ] **Step 4:** 瀏覽器在 1280px 與 390px 檢查 Day 04、CS 07–09：無左右捲動、闖關模式能玩、深淺色可讀。
- [ ] **Step 5: Commit**

### Task 6: 收尾

- [ ] **Step 1:** `bun run verify && bun run site:check && bun run site:build` 全過。
- [ ] **Step 2:** 全分支審查（新的審查者），依結果修正。
- [ ] **Step 3:** 推送 `docs/cs-07-09`，開 PR。不合併到 `main`，等學員說「合併」。
