# 電腦科學副線第 2 批（CS 10–12）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 寫出 CS 10 雜湊表（Day 05 之後）、CS 11 堆疊與佇列（Day 06 之後）、CS 12 排序與搜尋（Day 07 之後），延續第 1 批的資料結構與演算法主題。CS 13 編譯器主題不同，留給下一批。

**Architecture:** 純內容工作。網站、學習模式、`tsconfig.json` 在第 1 批已經認得 `cs/` 的練習；頁尾的「接著讀」由 `csNextStep` 自動算出。分支 `docs/cs-10-12` 疊在 PR #12（`docs/cs-07-09`）上，PR 的 base 設為 `docs/cs-07-09`。

**Tech Stack:** Markdown、Mermaid、TypeScript、`bun:test`。

**Spec:** `docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`（動工順序第 4 段、課程清單 CS 10–12）

## Global Constraints

- 段落、標題、引言行、白話規則、名詞表格式依 `docs/cs-authoring-guide.md`；練習格式依 `docs/lesson-authoring-guide.md` 第 7 節；口吻比照 CS 07–09。
- 學員會的東西以撰寫規範第 9 節為準：CS 10 只能假設 Day 01–05，CS 11 到 Day 06，CS 12 到 Day 07，加上 CS 00–09。
  - 還沒教的：`Map`／`Set`（CS 10 自己教，和 LeetCode 0217、0001 的說法一致）、`%`（CS 10 自己教）、`charCodeAt`（CS 10 自己教）、`split`／`join`（用到時當場說明）、陣列的 `slice`（CS 12 當場說明，接 Day 05 字串的 `slice`）、`new`（說明「Day 08 會解釋」）。
  - 不可用：`class`、`??`、`continue`、`.entries()`、discriminated union 的型別縮小（Day 17）。
  - 用索引取值時用 `if (x !== undefined)` 縮小型別，題目說明裡要提示。
- 每課 2 個必修＋1 個加練；README「練習」段落的中文題目說明與英文註解一字不差地對應要求。
- 測試不量時間；要看步驟數或搬動次數時，由函式回傳，測試比對確切數字。要求「不可用某個內建方法」時，用 `String(fn)` 檢查原始碼，並先呼叫函式，確保未作答時一定失敗。
- 每課至少 2 張 Mermaid 圖，每張 ≤ 12 個節點，節點文字用雙引號，箭頭加標籤。
- 課文裡的每段程式都在 scratchpad 實際執行過，輸出與課文一致；數值實際算過。
- 不改 Day 01–17 課文；不加任何套件。
- `bun run verify`、`bun run site:check`、`bun run site:build` 通過；`bun test cs/NN` 未作答必須失敗。

## Review Focus

- 練習只用到學員在那個時間點已學的語法，新工具在課文裡先教過。
- 中文題目說明與英文註解要求一致，特殊情況（空陣列、找不到、重複）都寫出來。
- 頁尾「接著讀」：CS 09 → Day 05、CS 10 → Day 06、CS 11 → Day 07、CS 12 → Day 08。README「下一課」段落與此一致，CS 09 的「下一課」文字改為提到 CS 10 已經寫好。
- 名詞表的解釋不引用還沒教的名詞。

---

### Task 1: CS 10 雜湊表

**Files:**

- Create: `cs/10-hash-tables/README.md`（約 50 分鐘）、`exercises/`、`solutions/`（01-hash-function、02-map-and-set、03-my-hash-table）
- Modify: `GLOSSARY.md`（「演算法與資料結構」分組）

比喻一路用「超商取貨櫃」：包裹依手機末兩碼放進 100 格裡的一格，取貨時算一下就知道去哪一格。

1. 用名字找東西：Day 05 的 `find` 是 O(n)；陣列用索引是 O(1)（CS 09）。想要「用名字也一步拿到」。
2. 雜湊函式：把 key 算成格子編號。教 `%` 與 `charCodeAt`；同一個 key 永遠算出同一格。
3. 碰撞：兩個 key 算出同一格。鴿籠原理；用「每格放一個小陣列」解決（鏈結法），順帶提開放定址。
4. 為什麼平均 O(1)：負載因子；太擠就換大櫃子、全部重放（接 CS 09 `Vec` 搬家）；最壞情況 O(n)。
5. JavaScript 的 `Map` 與 `Set`：`new Map`、`set`／`get`／`has`／`delete`／`size`；`Set` 的 `add`／`has`。物件的 key 比對看參考（Day 04）。
6. 用空間換時間：計數、找重複、用 `id` 建索引（接 Day 05、LeetCode 0217、0001）。

練習：01 字元碼總和、雜湊、分配到格子、數碰撞；02 用 `Map` 計數、用 `Set` 找第一個重複、用 `Map` 依 `id` 建索引；03（加練）自己做鏈結法雜湊表（建立、放入或更新、取出、換大櫃子）。到了 Rust：`HashMap`、`HashSet`。學術背景：Luhn 1953 年在 IBM 的內部備忘錄、Dumey 1956 年第一次公開發表、Morris 1968 年的論文讓 hashing 一詞進入學術文獻。

- [ ] **Step 1:** 寫練習、測試、解答；`SOLUTIONS=1 bun test cs/10` 全過，`bun test cs/10` 失敗。
- [ ] **Step 2:** 寫 README 與名詞；課文程式片段在 scratchpad 實際執行。
- [ ] **Step 3:** 驗證 Mermaid 能轉圖。
- [ ] **Step 4:** 事實查核：雜湊值、年份與人名。
- [ ] **Step 5:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:build`，預期通過。
- [ ] **Step 6: Commit**

### Task 2: CS 11 堆疊與佇列

**Files:**

- Create: `cs/11-stacks-and-queues/README.md`（約 45 分鐘）、`exercises/`、`solutions/`（01-stack、02-queue、03-two-stack-queue）
- Modify: `GLOSSARY.md`

比喻：堆疊是自助餐的一疊盤子（和 Day 03 的 call stack 同一個比喻）；佇列是手搖飲店門口排隊。

1. 只准做幾件事，反而好用：抽象資料型別。
2. 堆疊：後進先出；`push`／`pop`／看最上面；用陣列的尾端當頂端，都是 O(1)。例子：復原、瀏覽器上一頁。
3. call stack 就是堆疊：接回 Day 03、CS 08；Day 06 的 `throw` 一層一層往外找 `catch`。
4. 佇列：先進先出；用陣列的 `shift` 會讓後面全部挪位子（接 CS 09），改用「記住隊伍最前面在哪一格」。
5. 佇列在哪裡：印表機、客服排隊、event loop 預告（Day 11）。
6. 用堆疊解題：括號配對（LeetCode 0020）、後序運算式。

練習：01 打字與復原、計算後序運算式；02 用「隊頭索引」做佇列（不可用 `shift`）；03（加練）用兩個堆疊做佇列，並數出每個值被搬動幾次。到了 Rust：`Vec` 當堆疊、`VecDeque` 當佇列、panic 時的 unwinding。學術背景：Turing 1946 年 ACE 報告的 BURY／UNBURY、Bauer 與 Samelson 1957 年的「堆疊原理」專利、Erlang 1909 年的排隊理論。

- [ ] **Step 1–6:** 同 Task 1（檢查指令換成 `cs/11`），event loop 的輸出順序實際跑過。

### Task 3: CS 12 排序與搜尋

**Files:**

- Create: `cs/12-sorting-and-searching/README.md`（約 55 分鐘）、`exercises/`、`solutions/`（01-simple-sorts、02-sort-and-search、03-merge-sort）
- Modify: `GLOSSARY.md`

比喻：排序用整理撲克牌；二分搜尋用「終極密碼」。

1. 為什麼要排序：排好才能二分搜尋、找重複、找中位數；數「比較幾次」。
2. 選擇排序：每次挑最小的，O(n²)。
3. 插入排序：像整理手上的牌，最壞 O(n²)、幾乎排好時接近 O(n)。
4. 合併排序：拆成兩半各自排好，再合併；O(n log n)，用到 CS 08 的遞迴；額外記憶體 O(n)。
5. n log n 和 n² 差多少；穩定排序。
6. JavaScript 的排序：`toSorted()` 不給比較函式時當成文字比；穩定。
7. 二分搜尋再看一次：終極密碼；左右邊界；找「第一個大於或等於」的位置。

練習：01 選擇排序、插入排序、檢查是否排好（不可用 `sort`／`toSorted`）；02 用 `toSorted` 排名（同分保持原順序）、二分搜尋找插入位置；03（加練）合併兩個排好的陣列、合併排序。到了 Rust：`sort` 與 `sort_unstable`、`f64` 不能直接 `sort`、`binary_search` 回傳 `Result`。學術背景：von Neumann 1945 年的合併排序、Mauchly 1946 年第一次提到二分搜尋、Bloch 2006 年發現 Java 二分搜尋的溢位錯誤。

- [ ] **Step 1–6:** 同 Task 1（檢查指令換成 `cs/12`）。

### Task 4: 入口文件與網站檢查

**Files:**

- Modify: `cs/09-arrays-and-linked-lists/README.md`（「下一課」改寫：CS 10 已經寫好，仍建議讀完 Day 05 再讀）
- Modify: `README.md`（「電腦科學副線」表格加 CS 10–12）
- Modify: `leetcode/0001-two-sum/README.md`、`leetcode/0217-contains-duplicate/README.md`、`leetcode/0020-valid-parentheses/README.md`、`leetcode/0704-binary-search/README.md`（各加一句指向對應的 CS 課，若有自然的位置）

- [ ] **Step 1:** 改上述檔案。
- [ ] **Step 2:** `bun run site:build`；確認 Day 05／06／07 的「讀完之後」各列出 CS 10／11／12，CS 頁面的頁尾連結正確。
- [ ] **Step 3:** `bun run study` 實測一課：編輯器出現、執行測試有結果。
- [ ] **Step 4:** 瀏覽器 390px 檢查 CS 10–12：無左右捲動。
- [ ] **Step 5: Commit**

### Task 5: 收尾

- [ ] **Step 1:** `bun run verify && bun run site:check && bun run site:build` 全過。
- [ ] **Step 2:** 全分支審查（新的審查者），依結果修正。
- [ ] **Step 3:** 推送 `docs/cs-10-12`，開 PR（base `docs/cs-07-09`）。不合併，等學員說「合併」。
