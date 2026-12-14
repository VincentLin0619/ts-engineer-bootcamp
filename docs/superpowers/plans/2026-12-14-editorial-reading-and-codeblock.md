# 課文閱讀與程式碼區塊 UI 升級（Editorial Monograph）實作計畫

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 將課程網站所有課文頁的閱讀排版（課頭扉頁、目錄 Scrollspy、正文元件）與程式碼區塊（標題列、條件行號、一鍵複製、終端機辨識與溢位提示）升級為「現代技術精裝書（Editorial Monograph）」風格。

**Architecture:** 建置期（`site/src/markdown.ts`、`site/src/templates.ts`、`site/build.ts`）負責產生結構化 `.codeblock` HTML 與計算預估閱讀時間；瀏覽器端新增獨立模組 `site/src/client/reading.ts` 處理複製、橫向溢位偵測與目錄 Scrollspy，由 `main.ts` 掛載；視覺與雙主題衍生變數集中在 `site/src/styles.css`。

**Tech Stack:** Bun 1.4.5、TypeScript（strict）、Vanilla DOM + CSS（Rosé Pine Dawn／Moon）、`bun:test`、Biome。

**Spec:** `docs/superpowers/specs/2026-12-14-editorial-reading-and-codeblock-design.md`

## Global Constraints

- 一律使用 Bun 1.4.5，不安裝任何新的外部套件，不可修改 `site/src/client/liquid-glass/`。
- 程式碼註解一律使用英文；面向使用者的網頁文案與測試說明使用繁體中文（台灣習慣用語）。
- 不可改變 `.prose h2` 的 `textContent`（避免破壞 `site/src/client/study/anchor.ts` 的 `startsWith("練習")` 偵測）。
- 行號與介面文字不可進入剪貼簿或手動選取的程式碼內容。
- 須同時通過 `bun run verify`、`bun run site:check`、`bun run site:build`，Biome 不可有 error、warning、info。

## Review Focus

1. **程式碼內含空行與 HTML 特殊字元（`<`、`>`、`&`）**：空行渲染不塌陷，且複製出的純文字完整保留原本空行與原始字元。
2. **單行、`bash`、`text` 區塊不誤加行號**：避免把行號誤當成終端機指令一部分，但保留一致標題列與一鍵複製。
3. **Scrollspy 在頁面最頂端、最底端與短頁面的行為**：尚未捲過第一個 `h2` 時高亮第一節；捲到頁面最底時即使最後一節很短也能正確高亮最後一節。
4. **快速連點複製按鈕或剪貼簿 API 遭拒**：不會殘留過期計時器覆蓋新狀態，失敗時顯示「複製失敗」並在 1800ms 後恢復。
5. **非序列文件頁（`glossary/`、`roadmap/`）與手機寬度（390px）**：非序列頁 `h2` 不顯示章節編號；手機版課頭與程式碼區塊標題列不折行爆版或產生整頁橫向捲動。

---

### Task 1: Markdown 程式碼區塊結構與閱讀時間計算

**Files:**

- Modify: `site/src/markdown.ts:10-76,97-216`
- Create: `site/src/markdown.test.ts`

**Interfaces:**

- Consumes: `highlightLines`, `toLanguage`, `escapeHtml` from `site/src/highlight.ts`
- Produces:
  - `export type RenderedDoc`（新增 `readingMinutes: number`）
  - `export function estimateReadingMinutes(source: string): number`
  - `renderMarkdown(source, context)` 輸出新版 `.codeblock` HTML（含 `.codeblock-bar`、`.codeblock-lang`、`.codeblock-count`、`.codeblock-copy`、`.codeblock-scroll`、`<span class="code-line">`）

- [ ] **Step 1: 撰寫失敗測試 `site/src/markdown.test.ts`**

覆蓋以下斷言：

- `estimateReadingMinutes("")` 回傳 `3`（保底 3 分鐘）；含 1400 個中文字回傳約 `4` 分鐘；含多段程式碼時會納入程式碼閱讀時間。
- 多行 `ts`（4 行含空行與 `<T>` 泛型）：輸出含 `data-lang="ts"`、`data-lines="numbered"`、`<span class="codeblock-count">4 行</span>`、`class="codeblock-copy"`，有 4 個 `<span class="code-line">`，且第 2 個為空 `<span class="code-line"></span>`；`code-line` 之間沒有多餘換行字元，且擷取每個 `.code-line` 去標籤解碼後以 `\n` 接合等於原始程式碼。
- 單行 `ts`、多行 `bash`、無語言（`text`）：不含 `data-lines="numbered"`，且 1–3 行不含 `.codeblock-count`；`bash` 標題列含終端機 `<svg` 與「終端機」；無語言顯示「純文字」且含複製按鈕。
- `mermaid` 區塊維持輸出 `<div class="diagram">`，不轉為 `.codeblock`。

- [ ] **Step 2: 執行測試確認失敗**

Run: `bun test site/src/markdown.test.ts`
Expected: FAIL（`estimateReadingMinutes` 不存在且 `.codeblock` 結構尚未更新）

- [ ] **Step 3: 實作 `estimateReadingMinutes` 與新版 `renderCode`**

在 `site/src/markdown.ts`：

- 新增 `export function estimateReadingMinutes(source: string): number`：
  - 分離 fenced code block 行數（以每分鐘 35 行計算），剩餘正文移除 Markdown 符號與 URL 後，統計 CJK 字元數（`/[\u3400-\u9fff\uf900-\ufaff]/g`，每分鐘 350 字）與拉丁詞數（`/[A-Za-z0-9_]+/g`，每分鐘 220 詞），加總取 `Math.max(3, Math.round(total))`。
- 更新 `LANGUAGE_LABELS` 補齊 `text: "純文字"`；`NUMBERED_LANGS = new Set(["ts", "sql", "json"])`。
- 新增精巧 SVG 常數：`ICON_TERMINAL`（`>_`）、`ICON_COPY`、`ICON_CHECK`。
- 更新 `renderCode`：
  - `const highlighted = highlightLines(source, lang);`
  - `const numbered = NUMBERED_LANGS.has(lang) && highlighted.length >= 2;`
  - 每行包為 `<span class="code-line">${line}</span>`，以 `""` 連接（不加 `\n`）。
  - 行數 `>= 4` 時輸出 `<span class="codeblock-count">${highlighted.length} 行</span>`。
  - `bash` 顯示 `ICON_TERMINAL`，其餘顯示 `<span class="codeblock-dot" aria-hidden="true"></span>`。
  - 複製按鈕輸出 `<button class="codeblock-copy" type="button" aria-label="複製程式碼">${ICON_COPY}${ICON_CHECK}<span class="codeblock-copy-label">複製</span></button>`。
- 在 `RenderedDoc` 補上 `readingMinutes: number`，於 `renderMarkdown` 回傳。

- [ ] **Step 4: 執行測試與型別檢查確認通過**

Run: `bun test site/src/markdown.test.ts && bun run site:check`
Expected: PASS

---

### Task 2: 課頭扉頁資訊整合（`templates.ts` & `build.ts`）

**Files:**

- Modify: `site/src/templates.ts:166-210`
- Modify: `site/build.ts:315-333`

**Interfaces:**

- Consumes: `RenderedDoc.readingMinutes` from `site/src/markdown.ts`
- Produces: `lessonPage(days, day, html, headings, cs, readingMinutes)` 輸出 `.lesson-meta`

- [ ] **Step 1: 更新 `lessonPage` 簽名與課頭 HTML**

在 `site/src/templates.ts`：

- `lessonPage` 新增第 6 參數 `readingMinutes: number`。
- 計算 `sectionCount = headings.filter((h) => h.level === 2).length`。
- 將原本單獨的 `<p class="lesson-source">...</p>` 升級為 `<ul class="lesson-meta" aria-label="本課資訊">`，依序包含：
  - `<li>約 ${readingMinutes} 分鐘閱讀</li>`
  - 若 `sectionCount > 0`：`<li>${sectionCount} 個小節</li>`
  - `<li class="lesson-meta-source"><a href="${SITE.repoUrl}/tree/main/${day.folder}">在 GitHub 打開資料夾</a></li>`
- 在 `site/build.ts` 呼叫 `lessonPage(...)` 時傳入 `doc.readingMinutes`。

- [ ] **Step 2: 執行網站型別檢查與建置驗證**

Run: `bun run site:check && bun run site:build`
Expected: 無型別錯誤、網站成功建置 55 頁。

---

### Task 3: 程式碼複製、橫向溢位偵測與目錄 Scrollspy

**Files:**

- Create: `site/src/client/reading.ts`
- Create: `site/src/client/reading.test.ts`
- Modify: `site/src/client/main.ts:1-25,550-567`

**Interfaces:**

- Consumes: `.codeblock` DOM 結構（Task 1）、`.toc-sections a` 與 `.prose h2[id]`
- Produces:
  - `export function extractCodeText(lines: readonly string[]): string`（供純測試驗證）與 DOM wrapper `codeTextOf(code: Element): string`
  - `export function pickActiveHeadingId(headings: readonly { id: string; top: number }[], threshold: number, atBottom: boolean): string | undefined`
  - `export function setupCodeBlocks(root?: ParentNode): void`
  - `export function setupTocSpy(): void`

- [ ] **Step 1: 撰寫失敗測試 `site/src/client/reading.test.ts`**

覆蓋以下斷言：

- `pickActiveHeadingId`：
  - 空陣列回傳 `undefined`。
  - 捲動在頂端（全部 `top > threshold`）回傳第一個 heading 的 `id`。
  - 捲動至中段時回傳最後一個 `top <= threshold` 的 `id`。
  - `atBottom === true` 時回傳最後一個 heading 的 `id`（解決頁尾短章節無法到達頂部門檻的問題）。
- `extractCodeText`：保留空行並精準還原原本換行。

- [ ] **Step 2: 執行測試確認失敗**

Run: `bun test site/src/client/reading.test.ts`
Expected: FAIL（`reading.ts` 尚未建立）

- [ ] **Step 3: 實作 `site/src/client/reading.ts` 並於 `site/src/client/main.ts` 掛載**

在 `site/src/client/reading.ts`：

- 實作 `extractCodeText`、`codeTextOf`（若存在 `.code-line` 則逐行取 `textContent ?? ""` 交給 `extractCodeText`，否則回傳 `code.textContent ?? ""`）。
- 實作 `setupCodeBlocks()`：
  - 為每個 `.codeblock` 綁定 `.codeblock-copy` click：寫入 `navigator.clipboard.writeText(...)`；以 `WeakMap<HTMLButtonElement, number>` 管理 1800ms timer，連點時先 `clearTimeout` 再更新；成功設定 `dataset.state = "copied"` 與文字「已複製」，失敗設定 `dataset.state = "error"` 與文字「複製失敗」，到期後移除 `dataset.state` 並還原文字「複製」。
  - 為每個 `.codeblock-scroll` 偵測水平捲動溢位（`scrollWidth - clientWidth > 2`）：切換 `dataset.overflowLeft`（`scrollLeft > 2`）與 `dataset.overflowRight`（`scrollLeft < maxScroll - 2`），透過 passive `scroll` 與 `ResizeObserver` 維持同步。
- 實作 `setupTocSpy()`：
  - 取得 `.toc-sections a[href^="#"]` 與對應的 `.prose h2[id]`；若無則提早返回。
  - 以 `requestAnimationFrame` 節流監聽 `scroll` 與 `resize`，計算每個 `h2.getBoundingClientRect().top` 與 `atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4`，呼叫 `pickActiveHeadingId(..., headerHeight + 36, atBottom)`。
  - 切換 `.toc-sections a` 的 `.is-active` 與 `aria-current="location"`。
- 在 `site/src/client/main.ts` 匯入並於初始化區段呼叫 `setupCodeBlocks()` 與 `setupTocSpy()`。

- [ ] **Step 4: 執行測試與型別檢查**

Run: `bun test site/src/client/reading.test.ts && bun run site:check`
Expected: PASS

---

### Task 4: Editorial Monograph 樣式實作（`site/src/styles.css`）

**Files:**

- Modify: `site/src/styles.css:5-132,229-242,1286-1728,2103-2170`

**Interfaces:**

- Consumes: Task 1–3 的所有 class 名稱與 `data-*` 屬性（`.lesson-meta`、`.codeblock-bar`、`.codeblock-lang`、`.codeblock-dot`、`.codeblock-count`、`.codeblock-copy`、`data-state="copied" | "error"`、`.codeblock-scroll`、`data-overflow-left`、`data-overflow-right`、`data-lines="numbered"`、`.code-line`、`.toc-sections a.is-active`）

- [ ] **Step 1: 新增淺／深雙主題衍生 CSS Token**

在 `:root`、`@media (prefers-color-scheme: dark)` 及 `:root[data-theme="dark"]` 補上 `--code-bg`、`--code-bar`、`--code-line-hl`、`--code-gutter`、`--table-head`。

- [ ] **Step 2: 升級目錄欄（`.course-aside`、`.toc-sections`）與課頭（`.lesson-head`、`.lesson-meta`）**

- 桌面 `.course-aside` 加右側細分隔線 `border-right: 1px solid var(--card-line)` 與 `padding-right: 1.5rem`。
- `.toc-sections a` 支援 `.is-active` 左側 `2px` 亮條（`::before`）、文字提亮與柔和底色過渡。
- `.lesson-head` 底部加入書冊分隔線（`padding-bottom: 1.5rem; border-bottom: 1px solid var(--line)` + 短距漸層底標 `::after`）；樣式化 `.lesson-meta` 清單（flex wrap、細直隔線、清晰對比）。

- [ ] **Step 3: 精修正文排版（`.prose`）與行內程式碼**

- `:not(pre) > code` 加上 `font-size: 0.85em`、柔和微底色、`1px solid` 淡框線與 `border-radius: 5px`。
- `.lesson .prose` 與 `.cs-lesson .prose` 啟用 `counter-reset: prose-section`，`h2` 以 `::before` 顯示等寬兩位序號（`counter(prose-section, decimal-leading-zero)`），絕不影響 `h2.textContent`。
- 升級 `blockquote`（淡外框＋左側 `3px solid var(--accent)`＋較佳文字對比）、`.table-wrap` / `thead th`（`--table-head` 底色）與 `tbody tr:hover td`（`var(--hl)`）、清單 `::marker`、`hr` 漸隱細線。

- [ ] **Step 4: 重寫 `.codeblock` 家族樣式與語法高亮微調**

- 實作 `.codeblock` 卡片、`--lang-color` 語言色票（`ts` / `sql` / `bash` / `json` / `text`，深淺主題皆有高辨識度）、`.codeblock-bar` 頂欄、`.codeblock-copy` 按鈕（預設／hover／`copied`／`error` 狀態與圖示切換）。
- 實作 `.codeblock-scroll` 左右溢位漸層遮罩（`data-overflow-left` / `data-overflow-right`）。
- 實作 `pre > code`（`display: grid; min-width: max-content;`）、`.code-line`（空行 `:empty::after`、hover 行高光）、`.codeblock[data-lines="numbered"]` CSS Counter 行號欄（`user-select: none`、右對齊、細右邊界線）。
- 實作 `bash` 終端機專屬外觀與手機寬度（`<= 40rem`）響應式微調；`.tk-kw` 加 `font-weight: 500`。

- [ ] **Step 5: 執行格式、Lint 與建置檢查**

Run: `bun fmt && bunx biome check . && bun run site:check && bun run site:build`
Expected: 全部通過、0 warning/error。

---

### Task 5: 完整驗證與瀏覽器實機視覺驗收

**Files:**

- Verify only（若視覺驗收發現細節瑕疵再精準修補）

- [ ] **Step 1: 執行完整自動化驗證套件**

Run: `bun run verify && bun run site:check && bun run site:build`
Expected: 全部通過（包含所有新增與既有 1311+ 測試、型別檢查、Biome、格式檢查與網站建置）。

- [ ] **Step 2: 啟動本機預覽並以瀏覽器實機檢視**

- 背景啟動 `bun site/serve.ts`（`http://localhost:4321/`）。
- 使用 `chrome-devtools-mine` 檢查以下頁面與狀態（淺色／深色雙主題 + 桌面 1440px／手機 390px）：
  - `day-05/`（TypeScript + 終端機 + 表格 + 練習區 `study-invite`）
  - `day-12/`（SQL + TypeScript + 長目錄 Scrollspy）
  - `cs/07-algorithms-and-complexity/`（電腦科學課頭與章節編號）
  - `glossary/`（確認非序列頁無自動編號）
- 實際觸發複製按鈕與捲動測試，截圖檢視細節；確認無瑕疵後關閉預覽伺服器。
