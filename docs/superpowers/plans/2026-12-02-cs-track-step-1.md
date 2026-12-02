# 電腦科學副線第 1 段 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 網站認得 `cs/` 這條線，寫好撰寫規範、名詞表，以及電腦科學第 0 週的 CS 00–02。

**Architecture:** `cs/NN-slug/README.md` 的標題與引言行（`> 章節｜Day NN 之前／之後｜約 N 分鐘`）由 `site/src/cs-track.ts` 的純函式解析，`site/build.ts` 用它產生 `cs/` 索引頁、每課頁面，以及 Day 頁面上的「開始之前／讀完今天」提示。名詞表是根目錄的 `GLOSSARY.md`，比照 `ROADMAP.md` 轉成 `glossary/` 頁。

**Tech Stack:** Bun 1.4.5、`bun:test`、`Bun.markdown`、既有的 site 模板與 CSS。

**Spec:** `docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`（動工順序第 1 段）

## Global Constraints

- 不新增任何套件；不改 Day 01–17 的課文（Day 01–03 白話改寫是第 3 段）。
- 第 0 週沒有程式練習與測試；用「動手想一想」加答案、自我檢查清單、闖關圖解。
- 每課固定段落與順序依 `docs/cs-authoring-guide.md`（Task 3 建立）。
- 每課至少 2 張 Mermaid 圖，每張 ≤ 12 個節點，節點文字用雙引號。
- 英文經典只能放在「選讀」，標明英文。
- 每個新名詞：先白話或生活比喻，再給正式名稱與英文；同時加進 `GLOSSARY.md`。
- `bun run verify` 與 `bun run site:check`、`bun run site:build` 必須通過；`bunx biome check .` 不能有任何 error、warning、info。

## Review Focus

- 只有 `cs/README.md`、沒有任何課的資料夾：建置不能失敗。→ Task 1 的 `csLessonsForDay([], 1)` 測試。
- 引言行缺「Day NN」或缺分鐘數：該課照常產生頁面，只是不出現在 Day 頁提示。→ Task 1 的 `parseCsLead` 測試。
- 課文用相對連結連到 `../01-zeros-and-ones/README.md`、`../../GLOSSARY.md`、`../../day-01-setup-variables-types/README.md`：網站上要變成站內網址，不是 GitHub 連結。→ Task 2 建置後檢查 HTML。
- 手機寬度 390px：首頁副線清單與 Day 01 的提示卡不能左右捲動。→ Task 2 瀏覽器檢查。
- Day 01 頁面的「開始之前」提示只列出存在的課（現在只有 CS 00–02）。→ Task 2 建置後檢查。

---

### Task 1: 解析副線課程資訊

**Files:**

- Create: `site/src/cs-track.ts`
- Test: `site/src/cs-track.test.ts`

**Interfaces:**

- Produces:
  - `type CsWhen = { kind: "before" | "after"; day: number }`
  - `type CsLessonInfo = { folder: string; slug: string; code: string; number: number; title: string; lead: string | undefined; chapter: string; when: CsWhen | undefined; minutes: number | undefined }`（`folder` 例 `cs/00-where-computers-come-from`，`slug` 例 `00-where-computers-come-from`，`code` 例 `CS 00`）
  - `parseCsHeading(source: string): { number: number; title: string } | undefined`（`# CS 00 — 電腦從哪裡來`）
  - `parseCsLead(lead: string | undefined): { chapter: string; when: CsWhen | undefined; minutes: number | undefined }`
  - `csLessonsForDay(lessons: CsLessonInfo[], day: number): { before: CsLessonInfo[]; after: CsLessonInfo[] }`（依 `number` 排序）
  - `formatCsWhen(when: CsWhen | undefined): string`（`Day 01 之前`／`Day 04 之後`／`""`）

- [ ] **Step 1: 寫失敗的測試**：`parseCsHeading("# CS 02 — 數字與文字在電腦裡\n")` → `{ number: 2, title: "數字與文字在電腦裡" }`；沒有標題 → `undefined`。`parseCsLead("電腦科學第 0 週｜Day 01 之前｜約 40 分鐘")` → `{ chapter: "電腦科學第 0 週", when: { kind: "before", day: 1 }, minutes: 40 }`；`"電腦科學副線｜建議在 Day 04 之後｜約 45 分鐘"` → `after` 4、45；`"電腦科學副線"` → when、minutes 都是 `undefined`；`undefined` → chapter `""`。`csLessonsForDay` 對三課（before 1、before 1、after 4）在 day 1 回傳 before 兩課、after 空；day 4 回傳 after 一課；空陣列不丟例外。`formatCsWhen` 三種輸出。
- [ ] **Step 2: 執行 `bun test site/src/cs-track.test.ts`**，預期 FAIL（模組不存在）。
- [ ] **Step 3: 實作 `site/src/cs-track.ts`**。
- [ ] **Step 4: 執行 `bun test site/src/cs-track.test.ts`**，預期 PASS；`bunx biome check site/src` 無訊息。
- [ ] **Step 5: Commit**

### Task 2: 網站產生副線頁面

**Files:**

- Modify: `site/build.ts`（discoverCsLessons、pageFor、輸出 `cs/`、`cs/<slug>/`、`glossary/`、頁數統計）
- Modify: `site/src/templates.ts`（`csIndexPage`、`csLessonPage`、`lessonPage` 多一個 `cs: { before; after }` 參數、首頁副線區塊與 hero、導覽列「電腦科學」、頁尾「名詞表」、`active` 加 `"cs"`）
- Modify: `site/src/styles.css`（`.cs-note` 提示卡）
- Create（暫時）: `cs/README.md`、`GLOSSARY.md` 最小內容，讓建置有東西可轉（Task 3 寫完整內容）

**Interfaces:**

- Consumes: Task 1 全部。
- Produces: 網址 `cs/`、`cs/<slug>/`、`glossary/`；課文相對連結 `cs/<folder>/README.md` → `cs/<slug>/`、`GLOSSARY.md` → `glossary/`、`cs/README.md` → `cs/`。

- [ ] **Step 1:** `discoverCsLessons()` 讀 `cs/` 下符合 `^\d{2}-[a-z0-9-]+$` 的資料夾；資料夾不存在回傳 `[]`；標題不符合 `parseCsHeading` 時丟出「cs/<folder>/README.md 的第一行要是「# CS NN — 主題」」。
- [ ] **Step 2:** `csLessonPage`：麵包屑「電腦科學」、`h1`、`facts`（chapter、formatCsWhen、`約 N 分鐘`）、GitHub 連結、prose、上一課／下一課（頭尾回到 `cs/`），`page` 用 `cs-<slug>`，`active: "cs"`。`csIndexPage`：表格（課、主題、建議時機、時間）＋`cs/README.md` 內文。
- [ ] **Step 3:** Day 頁：`before` 非空時在 prose 前放 `<aside class="cs-note">`「開始 Day NN 之前，先讀電腦科學第 0 週」＋連結清單；`after` 非空時在 pager 前放「讀完今天，可以讀電腦科學副線」。
- [ ] **Step 4:** 首頁：hero 主按鈕改「從第 0 週開始」連到第一課（沒有任何 cs 課時維持 Day 01），副按鈕維持課綱；hero 說明改成從零開始；在課綱前加「電腦科學第 0 週」區塊，沿用 `.side-track`、`.lc-card`、`.lc-list` 樣式，列出每課與建議時機，連到 `cs/`。導覽列在「課綱」後加「電腦科學」。頁尾加「名詞表」連結。
- [ ] **Step 5:** `bun run site:check && bun run site:build`，預期成功；`grep` 檢查 `site/dist/day-01/index.html` 含 `cs-note` 與三個 `cs/0` 連結、`site/dist/day-02/index.html` 不含 `cs-note`、`site/dist/cs/00-*/index.html` 的「下一課」連到 `cs/01-*`。
- [ ] **Step 6:** `bun run site:dev`，瀏覽器在 1280px 與 390px 檢查首頁、`cs/`、Day 01、一課副線頁，無左右捲動、深淺色都可讀。
- [ ] **Step 7: Commit**

### Task 3: 撰寫規範與入口文件

**Files:**

- Create: `docs/cs-authoring-guide.md`
- Modify: `docs/lesson-authoring-guide.md` §1（學員設定改成「完全沒寫過程式」，Day 01 前先讀第 0 週）、§5（白話規則、名詞表規則）
- Modify: `CLAUDE.md`（指向副線規範與 `GLOSSARY.md`）
- Modify: `README.md`（「開始之前」說明第 0 週；「電腦科學副線」段落；其他檔案表格）
- Modify: `ROADMAP.md`（「持續進行」的資料結構與演算法指向副線）
- Write: `cs/README.md`（這條線是什麼、怎麼讀、課程清單由網站產生、各課固定段落的用途）、`GLOSSARY.md`（格式：依注音或筆畫不拘，按主題分組；每條「名詞（英文）：白話一句。首次出現：[CS NN](…)」）

`docs/cs-authoring-guide.md` 必須定下：資料夾與檔名、標題與引言行格式（Task 1 解析的那兩行）、固定段落順序（學習目標、觀念說明、這門課裡哪裡出現過〔第 0 週省略〕、動手想一想／練習、面試會怎麼問、到了 Rust〔可省略〕、學術背景〔一段〕、選讀、自我檢查清單、下一課）、「面試會怎麼問」格式（問題＋回答重點，2–3 題）、第 0 週不附測試、CS 07 起練習沿用課程撰寫規範第 7 節、課號與主題以 spec 表格為準、驗證指令。

- [ ] **Step 1:** 寫上述文件。
- [ ] **Step 2:** `bun fmt` 後 `bun run verify`，預期通過；`bun run site:build` 成功，`glossary/` 與 `cs/` 頁有內容。
- [ ] **Step 3: Commit**

### Task 4–6: CS 00、CS 01、CS 02

每課一個 task，內容與段落依 spec 表格與 `docs/cs-authoring-guide.md`：

| Task | 資料夾                             | 必含觀念                                                                                                               |
| ---- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 4    | `cs/00-where-computers-come-from/` | 輸入／處理／儲存／輸出；機械時代到電子時代的簡史；圖靈機與圖靈完備；馮紐曼架構；CPU、記憶體、儲存裝置的分工            |
| 5    | `cs/01-zeros-and-ones/`            | 為什麼用兩種狀態；位元與 2ⁿ 種組合；二進位與換算；位元組與 KB／MB／GB（1000 與 1024）；十六進位與 `0x`                 |
| 6    | `cs/02-numbers-and-text/`          | 整數範圍與溢位；補數表示負數；浮點數與 `0.1 + 0.2`、整數存金額；ASCII、Unicode、UTF-8、Big5 亂碼；同一串位元的不同意思 |

每個 task 的步驟：

- [ ] **Step 1:** 寫 README（含「動手想一想」與答案、面試題、學術背景、選讀、自我檢查清單、下一課連結），新名詞加進 `GLOSSARY.md`。
- [ ] **Step 2:** 驗證 Mermaid：`bunx -p @mermaid-js/mermaid-cli mmdc` 轉每張圖；無法使用時以 `bun run site:build` 加瀏覽器實際開啟頁面確認每張圖都畫出來，闖關模式可以玩。
- [ ] **Step 3:** 事實查核：年份、數值（例如 `0.1 + 0.2` 的輸出、`中` 的 Unicode 與 UTF-8 位元組）用 `bun -e` 實際算一次。
- [ ] **Step 4:** `bun fmt`、`bun run verify`、`bun run site:build` 通過。
- [ ] **Step 5: Commit**

### Task 7: 收尾

- [ ] **Step 1:** `bun run verify && bun run site:check && bun run site:build` 全過。
- [ ] **Step 2:** 推送 `docs/cs-rust-plan` 分支，開 PR（說明第 1 段內容與學員檢查重點：口吻與深度）。不合併到 `main`，等學員說「合併」。
