# 課文閱讀與程式碼區塊 UI 設計規格（Editorial Monograph）

日期：2026-12-14  
範圍：課程網站（`site/`）所有課文閱讀頁（Day 01–17、CS 00–21、LeetCode、Roadmap、名詞表）與程式碼區塊

## 1. 意圖與設計定位

目前課程網站已具備良好的視覺基底（Rosé Pine Dawn／Moon 淺深雙主題、`Chiron Sung HK` 襯線標題配 `Chiron Hei HK` 無襯線內文、以及 Liquid Glass UI 控制元件），但課文閱讀頁與程式碼區塊仍停留在基本排版階段：

- 程式碼區塊缺少標題列、行號、一鍵複製與終端機區辨，長程式碼容易與右上角語言標籤重疊。
- 課文長頁閱讀時，左側目錄沒有捲動定位（Scrollspy）；標題層級、表格、引用框與行內程式碼的視覺份量尚未拉開。

本設計採用 **方向 A：現代技術精裝書（Editorial Monograph）**——以中文技術出版物的排版秩序與克制細節為核心，強化閱讀節奏與程式碼工作台質感，同時自然融入現有首頁與 Liquid Glass 語彙。

### 目標（Goals）

1. 讓課文閱讀體驗具備清晰的書頁層次、穩定的閱讀節奏與即時的章節定位回饋。
2. 讓程式碼區塊具備工作台般的精緻度與實用性（清楚的語言識別、多行行號、零污染一鍵複製、終端機與程式碼的明確區分）。
3. 同時支援淺色（Rosé Pine Dawn）與深色（Rosé Pine Moon）主題、桌面與手機寬度、以及 `prefers-reduced-motion`。

### 非目標（Non-Goals）

- 不更動首頁（`homePage`）版面、動畫播放器（`player/`）與故事插畫播放器（`story/`）核心外觀。
- 不新增任何外部 runtime 套件，不修改 `site/src/client/liquid-glass/` 內任何檔案。
- 不改動課程 Markdown 內容或練習檔案結構。

### 反目標（Anti-Goals）

- 不使用 cliché 裝飾：不加 macOS 紅黃綠三圓點、不用浮誇發光邊框陰影、不用 ALL-CAPS eyebrow 標籤、不在每個段落堆砌無意義的捲動淡入動畫。
- 行號與介面文字絕不能混入剪貼簿或手動選取的程式碼內容。
- 不可破壞 `findPracticeSpot`（依賴 `.prose h2` 的 `textContent.startsWith("練習")`）與本機學習模式（`bun run study`）。

## 2. 評估過的方向與取捨

| 方向                                         | 特色                                                                                       | 取捨                                             | 結論                                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------ | ---------------------------------------------- |
| **A. 現代技術精裝書（Editorial Monograph）** | 延續 Rosé Pine 雙主題與襯線書冊感，精修排版秩序、Scrollspy、工作台程式碼卡片與輕量複製按鈕 | 風格知性沉靜，視覺張力較內斂                     | **採用**：與現有首頁、動畫與長期自學閱讀最契合 |
| B. 紙面 × 深色 IDE 反差                      | 淺色頁面固定搭配深色 Rosé Pine Moon 程式碼區塊                                             | 強對比吸睛，但淺色模式下與淺色動畫播放器視覺割裂 | 不採用                                         |
| C. 專注手冊 × 玻璃閱讀工具                   | 額外新增浮動玻璃字級切換、側欄收合與超長程式碼折疊                                         | 互動巧思多，但新增狀態與維護面偏大               | 不採用（保留為後續擴充可能）                   |

## 3. 視覺 Token 與排版系統

延續 `site/src/styles.css` 現有 Rosé Pine 雙色票與字體（`Chiron Sung HK` / `Chiron Hei HK` / `Fira Mono`），新增一組跟隨深淺主題的語意衍生變數：

### 色彩衍生 Token

| Token            | 淺色（Rosé Pine Dawn）                                   | 深色（Rosé Pine Moon）                                   | 用途                                   |
| ---------------- | -------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------- |
| `--code-bg`      | `color-mix(in srgb, var(--surface) 78%, var(--bg))`      | `color-mix(in srgb, var(--bg) 52%, var(--surface))`      | 程式碼畫布底色，與正文表面拉開微弱層次 |
| `--code-bar`     | `color-mix(in srgb, var(--overlay) 62%, var(--surface))` | `color-mix(in srgb, var(--overlay) 52%, var(--surface))` | 程式碼頂部標題列底色                   |
| `--code-line-hl` | `color-mix(in srgb, var(--iris) 7%, transparent)`        | `color-mix(in srgb, var(--iris) 10%, transparent)`       | 程式碼單行懸停微高光                   |
| `--code-gutter`  | `color-mix(in srgb, var(--faint) 78%, transparent)`      | `color-mix(in srgb, var(--faint) 82%, transparent)`      | 行號欄數字顏色                         |
| `--table-head`   | `color-mix(in srgb, var(--overlay) 55%, var(--surface))` | `color-mix(in srgb, var(--overlay) 55%, var(--surface))` | 表格表頭柔和底色                       |

語言識別色（`--lang-color`，由 `.codeblock[data-lang="..."]` 指定）：

- `ts`：`var(--pine)`（深色：`var(--accent)`）
- `sql`：`var(--gold)`
- `bash`：`var(--foam)`
- `json`：`var(--iris)`
- `text`：`var(--faint)`

### 設計自審（防樣板檢核）

- 不使用 ALL-CAPS 小標或「A · B · C」中點串接字串：課頭資訊使用清晰間距與淡色細直隔線呈現。
- 章節序號僅套用於**真正有序的課程內容**（`.lesson .prose` 與 `.cs-lesson .prose`），名詞表與獨立說明頁不加編號。
- 複製按鈕採輕量純 CSS + SVG 實作，避免在一頁 20+ 個程式碼區塊同時掛載多個 WebGL2 `GlassActionButton` 造成效能與視覺噪音。

## 4. 課文閱讀體驗設計

### 4.1 課頭扉頁（`.lesson-head`）

- 在建置期（`site/src/markdown.ts`）計算每頁的 `readingMinutes`（依中文字元與英文／程式碼詞彙估算，至少 3 分鐘）與 `h2` 數量。
- 課頭結構升級為書頁扉頁：
  - 保留左側標誌性的大漸層數字（`.lesson-num`）與右側標題／導言。
  - 下方整合乾淨的 `.lesson-meta` 列：顯示「約 N 分鐘閱讀」、「M 個小節」（若 `headings` 含 `h2`）與「在 GitHub 打開資料夾」連結（附簡潔外部圖示）。
  - 課頭底部加入精緻雙層分隔線（`1px solid var(--line)` + 短距漸層裝飾底邊），明確區隔扉頁與正文。
- `csLessonPage` 與 `problemPage` 保留既有的 `.facts` 資訊標籤，並微調標籤與 `.crumb` 麵包屑間距使其與主線課頭風格統一。

### 4.2 左側目錄與捲動定位（Scrollspy）

- 桌面版（`>= 62rem`）`.course-aside` 右側加入細緻分隔線（`border-right: 1px solid var(--card-line)`）與適當右內距，區隔目錄欄與正文欄。
- 於 `site/src/client/main.ts` 加入輕量 Scrollspy（`setupTocSpy()`）：
  - 監聽 `.prose h2[id]` 在視窗中的位置（使用 `IntersectionObserver` + 捲動邊界校正，確保捲到最頂或最底都能準確對應）。
  - 為當前小節的 `.toc-sections a` 加上 `.is-active` 與 `aria-current="location"`。
  - `.toc-sections` 左側邊界線改以 `position: relative` 搭配 active 連結的 `2px` 高亮指示條（`var(--accent)`），文字轉為 `var(--text)` 並微加重（`font-weight: 500`）。

### 4.3 正文排版精修（`.prose`）

- **章節標題（`h2`）**：
  - 於 `.lesson .prose` 與 `.cs-lesson .prose` 啟用 CSS Counter（`counter-reset: prose-section`），在 `h2::before` 渲染等寬兩位序號（`01`、`02`…），字體 `var(--font-code)`、`0.78rem`、`var(--faint)`，位於標題上方或左側基線對齊，完全不改動 DOM `textContent`。
  - 調整上間距（`3.75rem`）與上分隔線質感，強化大節之間的呼吸感。
- **行內程式碼（`:not(pre) > code`）**：
  - `font-size: 0.85em`，底色 `color-mix(in srgb, var(--overlay) 78%, transparent)`，加上 `1px solid color-mix(in srgb, var(--line) 80%, transparent)` 細框與 `border-radius: 5px`，讓中英混排的型別與函式名稱清晰俐落。
- **引文框（`blockquote`）**：
  - 保留左側主題強調條（`3px solid var(--accent)`），外框補上柔和的 `1px solid var(--card-line)` 與較充裕的內距（`0.95rem 1.25rem 0.95rem 1.4rem`），文字色提升為 `color-mix(in srgb, var(--text) 88%, var(--muted))`，確保重點說明好讀不發灰。
- **表格（`.table-wrap` / `table`）**：
  - `thead th` 加上 `background: var(--table-head)`、較清楚的下底線（`border-bottom: 1px solid var(--line)`）與 `font-size: 0.86rem`。
  - `tbody tr:hover td` 加上柔和背景高光（`var(--hl)`），長對照表掃讀不易跳行。
  - `.table-wrap` 加上 `box-shadow: var(--edge)` 與精緻邊框。
- **清單與水平線**：
  - `ul li::marker` 採用 `var(--iris)`；`ol li::marker` 採用 `var(--font-code)` 與 `var(--muted)`，數字整齊對齊。
  - `hr` 改為克制的漸隱細線（`linear-gradient(90deg, transparent, var(--line) 15%, var(--line) 85%, transparent)`），上下留白 `2.5rem`。

## 5. 程式碼區塊設計（`.codeblock`）

### 5.1 HTML 結構（`site/src/markdown.ts`）

```html
<div class="codeblock" data-lang="ts" data-lines="numbered">
  <div class="codeblock-bar">
    <span class="codeblock-lang">
      <span class="codeblock-dot" aria-hidden="true"></span>TypeScript
    </span>
    <span class="codeblock-actions">
      <span class="codeblock-count">12 行</span>
      <button class="codeblock-copy" type="button" aria-label="複製程式碼">
        <!-- SVG icon + 複製 -->
      </button>
    </span>
  </div>
  <div class="codeblock-scroll">
    <pre><code><span class="codeblock-line">...</span><span class="codeblock-line">...</span></code></pre>
  </div>
</div>
```

### 5.2 細節規則

- **行號顯示條件**：
  - 僅當 `lang` 為 `ts`、`sql`、`json` 且行數 `>= 2` 時加上 `data-lines="numbered"`。
  - `bash`（終端機指令）、`text`（輸出結果／目錄樹）與所有單行程式碼皆**不顯示行號**，避免混淆指令與行號。
- **零污染行號與空行機制**：
  - `pre > code` 採用 `display: grid; min-width: max-content;`，每行包裹獨立的 `<span class="codeblock-line">...</span>`（元素間不插入額外 `\n` 以免 `white-space: pre` 產生雙倍空行）。
  - 空行（`<span class="codeblock-line"></span>`）透過 `.codeblock-line:empty::after { content: "\200B"; }` 維持穩定行高，且偽元素不進入 `textContent`。
  - 行號由 `.codeblock[data-lines="numbered"] .codeblock-line::before` 透過 CSS Counter 繪製並設定 `user-select: none`。
  - 一鍵複製函式從 `code.querySelectorAll(".codeblock-line")` 逐行讀取 `textContent` 並以 `\n` 接合，100% 逐字還原原碼、零行號污染。
- **行數標記**：當行數 `>= 4` 時顯示低調的「`N 行`」於複製鈕左側；短片段（1–3 行）省略以保持簡潔。
- **終端機（`data-lang="bash"`）專屬外觀**：
  - 標題列左側改顯示精細 `>_` SVG 圖示（取代色點）與「終端機」名稱，保留優雅的 `--foam` 左側強調條（`3px`），讓指令與範例程式碼一眼可辨。
- **無指定語言（`data-lang="text"`）**：
  - 顯示低調的「純文字」或「輸出」標籤（以淡色圓點呈現）與複製按鈕，維持全頁所有 `.codeblock` 的視覺一致性。
- **橫向捲動與單行高光**：
  - 桌面懸停（`@media (hover: hover)`）時，滑鼠所在 `.codeblock-line` 呈現極柔和的 `--code-line-hl` 底色，輔助對照長行內容。
  - `.codeblock-scroll` 內容超寬時，由 JS 切換 `data-overflow-right` / `data-overflow-left`，透過偽元素漸層遮罩提示可左右捲動。
- **一鍵複製互動（`site/src/client/main.ts`）**：
  - 點擊 `.codeblock-copy` 時呼叫 `navigator.clipboard.writeText(code.textContent ?? "")`。
  - 成功後設定 `data-state="copied"`，按鈕文字切為「已複製」、圖示切為勾選、邊框微亮為 `var(--accent)`，1800ms 後復原；失敗時顯示「複製失敗」。
  - `aria-live="polite"` 或清楚的按鈕文字變更確保無障礙回饋。

### 5.3 語法高亮微調（`.tk-*`）

- `.tk-kw` 加上 `font-weight: 500`，在淺／深色下讓控制流與宣告關鍵字更有視覺錨點。
- 其餘 Rosé Pine token 對應維持不變，確保與動畫播放器（`.player`）的語法著色完全一致。

## 6. 影響檔案清單（實作階段）

1. `site/src/markdown.ts`：更新 `renderCode` 結構、加入閱讀時間估算（`estimateReadingMinutes`）並回傳 `readingMinutes`。
2. `site/src/markdown.test.ts`（新增）：測試 `renderCode` 結構、行號規則、純文字還原零污染、閱讀時間估算。
3. `site/src/templates.ts`：於 `lessonPage` 課頭渲染 `.lesson-meta`（閱讀時間、小節數、GitHub 連結）。
4. `site/build.ts`：傳遞 `doc.readingMinutes` 至 `lessonPage`。
5. `site/src/styles.css`：新增程式碼衍生變數、重寫 `.codeblock` 家族樣式、升級 `.course-aside`、`.lesson-head`、`.prose`（`h2` 序號、行內 `code`、`blockquote`、表格、清單、`hr`）與響應式規則。
6. `site/src/client/main.ts`：加入 `setupCodeBlocks()`（一鍵複製與橫向溢位漸層提示）與 `setupTocSpy()`（左側目錄 Scrollspy）。

## 7. 驗證方式

1. 執行 `bun run verify`（含 `markdown.test.ts` 與全站參考解答測試）、`bun run site:check`、`bun run site:build`。
2. 啟動本機預覽（`bun run site:dev`），檢查淺色與深色主題、桌面（1440px）與手機（390px）視窗下的代表頁面：
   - 主線課文頁（如 `day-05-crud-in-memory`、`day-12-crud-sql`：含 TypeScript、SQL、bash、表格、引文與長目錄）
   - 電腦科學頁（`cs/07-algorithms-and-complexity`）
   - LeetCode 頁（`leetcode/0001-two-sum`）
   - 獨立文件頁（`glossary/`：確認非序列頁無自動編號）
3. 實測點擊程式碼複製按鈕（確認貼出無行號、換行完整）與捲動課文（確認左側目錄高亮跟隨與 `findPracticeSpot` 學習邀請區塊不受影響）。
