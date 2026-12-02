# 電腦科學第 0 週第 2 段 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 寫完電腦科學第 0 週其餘四課 CS 03–06，讓學員讀完第 0 週就能打開 Day 01 與本機學習模式。

**Architecture:** 純內容工作。網站在第 1 段已經認得 `cs/`，新課只要放進 `cs/NN-slug/README.md` 就會出現在 `cs/` 索引、首頁與 Day 01 的「開始之前」提示。每課新名詞同步加進 `GLOSSARY.md`；入口文件（`README.md` 課綱、撰寫規範第 9 節）補上新課。

**Tech Stack:** Markdown、Mermaid、既有的 `site/` 建置；事實與數值用 `bun -e` 或網路查證。

**Spec:** `docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`（動工順序第 2 段、課程清單 CS 03–06）

## Global Constraints

- 段落、標題、引言行、白話規則、名詞表格式全部依 `docs/cs-authoring-guide.md`；學員口吻比照已上線的 CS 00–02（學員已認可）。
- 第 0 週不出現程式碼，也不要求打指令；唯一例外是 CS 06，它的主題就是終端機，要帶學員實際打指令。
- 每課至少 2 張 Mermaid 圖，每張 ≤ 12 個節點，節點文字用雙引號，箭頭都加標籤（闖關模式才問得出有區別的題目）。
- 每課 30–60 分鐘；引言行「電腦科學第 0 週｜Day 01 之前｜約 N 分鐘」。
- 英文資料只放「選讀」並標「英文」；年份、人名、數值都要查證或實際算過。
- 不改 Day 01–17 課文（第 3 段才改寫 Day 01–03）；不加任何套件；不改 `site/` 程式，除非建置或手機版面出錯。
- `bun run verify`、`bun run site:check`、`bun run site:build` 通過；`bunx biome check .` 零訊息。

## Review Focus

- CS 06 的每一個指令在全新的 macOS 終端機（zsh）照抄都能成功，順序對：先裝 Bun、再 clone、`cd`、`bun install`，最後 `bun run study`。→ Task 4 在 scratchpad 的全新 clone 裡實際跑一次。
- Day 01 頁面的「開始之前」提示變成 7 課，手機寬度 390px 不能左右捲動，也不能把正文推到很下面而看不到開始點。→ Task 5 瀏覽器檢查。
- CS 00、CS 02 裡已經承諾的「CS 05 會比較兩者（TS 與 Rust 的執行方式）」「CS 05 會再詳細講型別」「程式……CS 05 會詳細講」要在 CS 05 兌現。→ Task 3 逐條對照。
- 課文相對連結（`../03-boolean-logic/README.md`、`../../day-01-setup-variables-types/README.md`、`../../README.md`）在網站上要變成站內網址。→ Task 5 建置後檢查 HTML。
- 名詞表的解釋不能用到還沒教的名詞（例如 CS 03 的條目不能用「行程」）。→ 每個 task 寫名詞時自查，Task 6 審查者再看一次。

---

### Task 1: CS 03 布林邏輯

**Files:**

- Create: `cs/03-boolean-logic/README.md`（約 40 分鐘）
- Modify: `GLOSSARY.md`（新增「邏輯」分組）
- Modify: `cs/02-numbers-and-text/README.md`（「下一課」改連 CS 03）

必含觀念，一個比喻用到底：捷運閘門（CS 00 用過悠遊卡閘門）。

1. 真與假：只有兩種答案的是非題，對應位元的 1 與 0，正式名稱布林值（Boolean）。
2. AND、OR、NOT 與真值表（truth table）。
3. 組合條件與括號；短路求值（short-circuit evaluation）：AND 遇到第一個假就停、OR 遇到第一個真就停。
4. 邏輯閘（logic gate）：電晶體開關串聯是 AND、並聯是 OR，NOT 把訊號反過來；XOR；半加器用 XOR 與 AND 算兩個位元相加（接回 CS 02 的二進位加法），說明 CPU 的計算就是由邏輯閘組成。
5. De Morgan 定律：NOT (A AND B) = (NOT A) OR (NOT B)，以及另一條；用閘門條件改寫示範。

圖：閘門判斷流程（顯示短路）、半加器、De Morgan 改寫前後的判斷流程，至少 2 張。到了 Rust：`bool`、`&&`／`||`／`!`，`if` 的條件一定要是 `bool`。學術背景：Boole（1847、1854）、De Morgan（1847）、Shannon 1937 年的碩士論文。

- [ ] **Step 1:** 寫 README 與名詞；CS 02「下一課」改成連到 `../03-boolean-logic/README.md`，並用一句話說明關聯。
- [ ] **Step 2:** 驗證 Mermaid：`bun /private/tmp/claude-501/-Users-kuan-Desktop-ts-engineer-bootcamp/07e8e3be-954a-4f4c-afc4-c9ff9dc60f36/scratchpad/check-mermaid.ts <outdir> cs/03-boolean-logic/README.md`，預期每張圖都轉成 SVG。
- [ ] **Step 3:** 事實查核：真值表、半加器四種輸入的結果、年份與人名。
- [ ] **Step 4:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:build`，預期通過。
- [ ] **Step 5: Commit**

### Task 2: CS 04 電腦怎麼執行程式

**Files:**

- Create: `cs/04-how-computers-run-programs/README.md`（約 50 分鐘）
- Modify: `GLOSSARY.md`（新增「電腦怎麼執行程式」分組）

接續 CS 00 的廚房比喻（CPU＝廚師、記憶體＝工作檯、SSD＝冰箱），不重講 CS 00 已經教過的「拿指令、看懂、執行」，而是往下一層：

1. 指令（instruction）：CPU 一次做一個很小的動作；暫存器（register）是廚師手上的位置。
2. 記憶體位址（memory address）：工作檯每一格有編號，每個位元組一個位址，常寫成十六進位；16 GB 約有 171 億個位址（實際算）。
3. 一個小程式怎麼一步一步跑：用「把兩個數字相加、存回去」走一次；程式計數器（program counter）是書籤，記住下一個指令的位址。
4. 作業系統（operating system）：餐廳經理，安排 CPU 時間（每秒切換很多次，看起來像同時）、分配記憶體、管理檔案與裝置。
5. 行程（process）：正在執行的程式；各自有自己的記憶體，彼此看不到，一個當掉不會拖垮其他；「活動監視器」看得到。
6. 檔案系統與路徑（file system、path）：資料夾是一棵樹；絕對路徑與相對路徑、`.` 與 `..`；macOS 用 `/`，Windows 用 `\`。

圖：程式計數器帶著 CPU 跑三個指令、作業系統輪流讓行程用 CPU、資料夾樹與路徑，至少 2 張。到了 Rust：Rust 程式編譯成作業系統直接執行的檔案；參考（reference）背後就是位址，Rust 會檢查它用得對不對。學術背景：分時系統 CTSS（1961，Corbató）、Unix（1969，Thompson 與 Ritchie）的樹狀檔案系統與 `/` 路徑。

- [ ] **Step 1:** 寫 README 與名詞。
- [ ] **Step 2:** 驗證 Mermaid（同 Task 1 的指令，換成本課檔案）。
- [ ] **Step 3:** 事實查核：位址數量、年份與人名。
- [ ] **Step 4:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:build`，預期通過。
- [ ] **Step 5: Commit**

### Task 3: CS 05 程式語言是什麼

**Files:**

- Create: `cs/05-what-is-a-programming-language/README.md`（約 50 分鐘）
- Modify: `GLOSSARY.md`（新增「程式語言」分組）

必含觀念：

1. 演算法是寫給電腦的食譜：步驟要明確、有限、每一步只有一種解讀；用「找出一疊考卷的最高分」畫流程圖（之後 Day 03–04 的迴圈會寫出來）。演算法已在 CS 01 收進名詞表，不重複新增。
2. 三層語言：機器碼（machine code，每種 CPU 不一樣，例如 Intel／AMD 與 Apple M 系列）、組合語言（assembly language）、高階語言（high-level language）；同一句「總價＝單價＋稅」在三層的樣子（`text` 區塊示意，不要求學員寫）。
3. 編譯與直譯（compile、interpret）：整本翻譯好再出版 vs. 口譯員邊聽邊翻；編譯器（compiler）、直譯器（interpreter）；現代 JavaScript 引擎兩者混用（即時編譯，JIT）。
4. 型別是什麼：接回 CS 02 第 6 節；型別決定位元怎麼讀、能做哪些操作；靜態型別（執行前檢查）與動態型別（執行時才發現）；例子用 `3 * "abc"`：JavaScript 跑出 `NaN`，TypeScript 執行前就報錯（兩者都用 `bun` 實際跑一次）。
5. JavaScript、TypeScript、Bun、Rust 各在哪裡：JavaScript（1995，網頁的語言）、TypeScript（2012，JavaScript 加上型別，執行前拿掉）、Bun（執行環境 runtime 與工具組，用 Safari 的 JavaScriptCore 引擎）、Rust（2015 年 1.0，編譯成機器碼，沒有垃圾回收，由編譯器檢查記憶體規則）；垃圾回收（garbage collection）一句話帶過，CS 17 再講。

必須兌現：CS 00「程式……CS 05 會詳細講」「TypeScript 的執行方式不太一樣，CS 05 會比較兩者」，CS 02「CS 05 會再詳細講型別」。圖：考卷最高分演算法、編譯 vs. 直譯、TS 與 Rust 從原始碼到 CPU 的兩條路，至少 2 張。學術背景：Hopper 的 A-0（1952）、Backus 的 FORTRAN（1957）、Church 1940 年的簡單型別論。

- [ ] **Step 1:** 寫 README 與名詞。
- [ ] **Step 2:** 驗證 Mermaid（同 Task 1 的指令，換成本課檔案）。
- [ ] **Step 3:** 事實查核：`bun -e 'console.log(3 * "abc")'` 印出 `NaN`；一個含 `3 * "abc"` 的暫存 `.ts` 檔在 scratchpad 用 `bun x tsc --noEmit` 或專案的 `bun check` 方式確認會報錯；年份與人名。
- [ ] **Step 4:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:build`，預期通過。
- [ ] **Step 5: Commit**

### Task 4: CS 06 工程師的工具

**Files:**

- Create: `cs/06-engineer-tools/README.md`（約 60 分鐘）
- Modify: `GLOSSARY.md`（新增「工程師的工具」分組）

以 macOS 為主（學員用 Mac），Windows 只在需要時用一句話註明。比喻：點餐，看圖點（圖形介面）vs. 直接跟店員說（終端機）。

1. 終端機與 shell：「終端機」App、shell 是聽懂指令的程式（macOS 預設 zsh）、提示字元、指令＋參數的結構。
2. 在資料夾之間移動：`pwd`、`ls`、`cd`、`cd ..`、目前所在的資料夾（接回 CS 04 的相對路徑）、Tab 補完、↑ 叫回上一個指令、<kbd>Ctrl</kbd>+<kbd>C</kbd> 停止。圖：打一個指令之後 shell、作業系統、行程各做什麼。
3. 安裝 Bun：`curl -fsSL https://bun.com/install | bash`，重開終端機後 `bun --version` 看到 1.4 開頭的版本；白話說明這行指令在做什麼，並提醒只照官方網站的安裝指令做。
4. 編輯器：VS Code，「打開資料夾」、左邊的檔案樹、存檔。
5. git：遊戲存檔點的比喻；repository、commit、GitHub、clone；`git config --global user.name`／`user.email`、`git status`、`git add`、`git commit -m`、`git log --oneline`；第一次打 `git` 時 macOS 會請你安裝開發者工具。圖：改檔案 → add → commit → 歷史紀錄 → push 到 GitHub。
6. 打開這門課：`git clone https://github.com/VincentLin0619/ts-engineer-bootcamp.git`、`cd ts-engineer-bootcamp`、`bun install`、`bun run study`，瀏覽器打開學習模式後點 Day 01；不想用終端機也可以先讀公開網站。

「動手想一想」照第 0 週規則出紙筆題（例如看一串指令說出最後在哪個資料夾）。到了 Rust：`rustup` 安裝、`cargo` 對照 `bun`（`cargo run`／`cargo test`）。學術背景：Unix shell（Thompson 1971、Bourne 1979）、管線（McIlroy 1973）、Git（Torvalds 2005）。「下一課」連到 Day 01。

- [ ] **Step 1:** 寫 README 與名詞。
- [ ] **Step 2:** 驗證 Mermaid（同 Task 1 的指令，換成本課檔案）。
- [ ] **Step 3:** 照抄驗證：在 scratchpad 執行 `git clone <本機 repo 路徑> fresh && cd fresh && bun install`，預期成功；`bun run study` 只確認會建置並印出 `http://127.0.0.1:4322/?token=` 網址後就停（不留伺服器）；`pwd`、`ls`、`cd ..`、`git status`、`git log --oneline` 在 zsh 照課文的順序跑一次，輸出和課文描述一致。
- [ ] **Step 4:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:build`，預期通過。
- [ ] **Step 5: Commit**

### Task 5: 入口文件與網站檢查

**Files:**

- Modify: `README.md`（第 0 週表格加 CS 03–06、刪掉「其餘的課會陸續加入」；「開始之前」加一句「沒用過終端機，先讀 CS 06」）
- Modify: `docs/lesson-authoring-guide.md` 第 9 節「第 0 週」列（補 CS 03–06 教過的東西，刪掉「CS 03–06 完成後補上」）

- [ ] **Step 1:** 改上述兩個檔案。
- [ ] **Step 2:** `bun run site:build`；`grep` 確認 `site/dist/day-01/index.html` 的 `cs-note` 有 7 個 `cs/0` 連結、`site/dist/cs/02-numbers-and-text/index.html` 的「下一課」連到 `cs/03-boolean-logic/`、`site/dist/cs/06-engineer-tools/index.html` 連到 `day-01/`，沒有任何 `github.com/.../blob/.../cs/` 形式的課文連結。
- [ ] **Step 3:** `bun site/serve.ts`，瀏覽器在 1280px 與 390px 檢查首頁、`cs/`、Day 01、CS 03–06 各一頁：無左右捲動、闖關模式能玩、深淺色可讀。
- [ ] **Step 4:** `bun fmt && bun run verify`，預期通過。
- [ ] **Step 5: Commit**

### Task 6: 收尾

- [ ] **Step 1:** `bun run verify && bun run site:check && bun run site:build` 全過。
- [ ] **Step 2:** 全分支審查（新的審查者），依結果修正。
- [ ] **Step 3:** 推送 `docs/cs-week0-part2`，開 PR。不合併到 `main`，等學員說「合併」。
