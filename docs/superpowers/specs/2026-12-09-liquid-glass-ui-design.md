# 網站控制元件改用 Liquid Glass UI

日期：2026-12-09。分支：`feat/liquid-glass`。

## 為什麼

學員希望網站的元件改成 <https://liquidglass.onemorethink.dev/> 的樣式：WebGL2 繪製的液態玻璃，滑過時鼓起，背景會被折射。

## 選了哪條路

| 做法                                          | 取捨                                                                                 | 結果         |
| --------------------------------------------- | ------------------------------------------------------------------------------------ | ------------ |
| A. React islands，加上原封不動的元件檔        | 外觀與官網一致；要新增 React、`@ui-sdk/*`（beta）、Tailwind，前端多約 184 KB（gzip） | **學員選擇** |
| B. 純 CSS 模仿（`backdrop-filter`＋SVG 濾鏡） | 不加套件；但做不出真正的折射與液滴動畫，也違反函式庫「不得重寫」的規則               | 不採用       |
| C. 整站改寫成 React                           | 課文是靜態內容，比 A 多出大量工作卻沒有好處                                          | 不採用       |

## 目標與非目標

- 目標：按鈕、按鈕群組、分段切換、滑桿、勾選框、輸入框改用 Liquid Glass UI 元件。
- 非目標：面板、卡片、列表列。函式庫的 `layout.md` 規定玻璃只用在控制元件，`GlassCard` 不能當版面容器。
- 不變：Rosé Pine 配色、課文、故事插圖、動畫場景、Monaco 編輯器。
- 反目標：不能讓頁面跳動（承襲 2026-11-30 的規則），也不能修改函式庫檔案。

## 架構

- `site/src/client/liquid-glass/`：從 `bilalgursen/liquid-glass`（commit `7c92b68`）整個資料夾原封不動複製，附上 `LICENSE`。biome 與 `bun fmt` 都略過這個資料夾。
- `site/src/client/glass/api.ts`：網站程式碼與玻璃元件之間的契約。`package.json` 的 `imports` 讓 `#glass` 在型別檢查時解析到 `api.ts`，打包時解析到 `index.tsx`。這樣網站的 `tsconfig`（含 `noUncheckedIndexedAccess`）就不會去檢查函式庫。
- `site/src/client/glass/index.tsx`：每個控制元件各是一個小型 React root（island），用 `flushSync` 同步渲染，讓原本的程式可以立刻量測或 focus。另外回傳一個代理物件（`disabled`、`label`、`setIcon`、`addEventListener`、`focus`），讓原本的程式碼幾乎不必改。
- `site/src/client/glass/tsconfig.json`：以函式庫原本的設定（strict，不開 `noUncheckedIndexedAccess`）檢查 islands 與函式庫；`site:check` 兩個 tsconfig 都會跑。
- `site/src/client/glass/glass.css`：Tailwind v4 入口，只載入 theme 與 utilities，不載入 Preflight（避免重設整個網站），改用只作用在 `.lg-island` 內的小型 reset。`dark:` 對應 `<html data-theme="dark">`；`--spacing` 依 17px 的根字級校正，讓一排控制元件剛好是 40px。`Bun.build` 透過 `bun-plugin-tailwind` 輸出 `assets/main.css`。
- `<html data-theme>`：現在一定會設定（使用者自選的主題，或系統主題），讓函式庫判斷主題的方式和網站一致；系統主題改變時，`main.ts` 會同步更新。

## 元件對應

| 原本                                                             | 現在                                                                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 頁首 GitHub、深淺色切換                                          | `GlassButton`（clear、sm、只有圖示）                                         |
| 首頁「從第 0 週開始」／「先看三週課綱」                          | `GlassButton asChild`（tinted accent／clear、lg）                            |
| 播放器與圖解的 ⏮ ◀ ▶ ▶ ⏭                                         | `GlassButtonGroup`（tinted `--overlay`）                                     |
| 播放速度 `<select>`                                              | `GlassTabs`                                                                  |
| 播放器進度 `<input type=range>`                                  | `RangeSlider`（標籤只給螢幕閱讀器）                                          |
| 進度與自我檢查的 checkbox                                        | `Checkbox`：原生 checkbox 留著存狀態（隱藏），玻璃版用 `change` 事件雙向同步 |
| 播放器輸入欄位                                                   | `GlassInput`                                                                 |
| 闖關、重新執行、學習模式按鈕、複製指令                           | `GlassButton`                                                                |
| 課程目錄展開列、測驗選項、故事步驟列、上一課／下一課卡片、進度格 | 維持原樣（屬於列表列或卡片，不是控制元件）                                   |

## 第二輪：凡是適合的地方都套用（2026-12-10）

學員要求「可以套用液態玻璃元件的區塊通通套用」。逐一對照函式庫每個元件的用途（`llms.txt` 的 verb 表與 `layout.md`）之後，結果如下。

### 新套用

| 位置                                     | 元件                                            | 理由                                                            |
| ---------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------- |
| 頁首四個頁面連結                         | `GlassButtonGroup`（連結，`asChild`）           | 相關的一組動作放在同一塊玻璃（Share），和函式庫官網的導覽列一樣 |
| 深淺色切換                               | `Switch`                                        | 「立即生效的開關」（Flip）；on 代表深色                         |
| 上一課／下一課                           | `GlassCard`                                     | 疊在色塊上的一小張內容卡（Hold）                                |
| 首頁「看電腦科學怎麼讀」「看副線怎麼練」 | `GlassButton asChild`                           | 按鈕形式的連結                                                  |
| 手機「課程目錄」                         | `GlassButton`                                   | 按鈕                                                            |
| 138 個「改看流程圖」、1 個「展開答案」   | `GlassButton`＋`aria-expanded` 控制 `<details>` | 遵循 disclosure 模式；原本的 `<summary>` 隱藏                   |
| 學習模式「還原成題目」的確認             | `GlassDialog alert`                             | 刪除前先問（Rise）；取代 `window.confirm`                       |
| 「複製指令」                             | `GlassActionButton`                             | 一個非同步動作，結果直接顯示在按鈕上（Merge）；每頁只有一個     |

### 不套用，以及原因

- 測驗選項：選項最長 57 字，還夾著程式碼，會換行；玻璃控制元件每排固定 32／40／48px 高，不能拉高。
- 故事步驟列：`GlassLens` 必須和選項在同一棵 React 樹裡（它從自己的父元素往下找 `role="radio"`），而步驟列是原生 DOM 的多行列表。
- 課程側欄、進度格、週卡片、首頁面板、lc-card、程式碼、表格：屬於面板或列表。`layout.md` 規定玻璃只用在控制元件，`GlassCard` 不能當版面容器。
- `GlassBadge`：文字會在玻璃裡不停流動，違反「自動播放的動態只限首頁入場」的規則。
- `sweepPage`：網站是一般的整頁換頁，已經有 view transitions；換頁前再播一道色帶只會多一段等待。
- 執行測試改成 `GlassActionButton`：一頁有好幾個練習，而函式庫規定一個畫面只能有一個。
- 學習模式的版本衝突：維持在編輯器裡顯示的提示。它在切回視窗時才出現，而且只關係到其中一個練習，用強制回應的對話框太突兀。
- Select、Menu、Dropdown、Popover、Search、DateReel、Toaster：網站目前沒有對應的介面，加了等於新增功能。

### 這一輪順便修的問題

- `styles.css` 最通用的規則（`*` 的 box-sizing、`a`、`:focus-visible`、`img`/`svg`）移到最底層的 `@layer site-base`。沒放進 layer 的規則一律蓋過任何 layer 裡的規則，所以原本會把 Tailwind 的 `box-content` 改回 border-box（複製按鈕的字因此被切掉），聚焦時也會把玻璃按鈕的圓角改成 3px。
- `.site-nav` 設成 `position: relative`，讓 Switch 隱藏的 input 被導覽列的 `overflow` 裁掉，否則手機版會水平捲動。

## 留給之後

- 若 `@ui-sdk/*` 脫離 beta，或函式庫發布新版，整個資料夾重新複製，再對照 `api.ts` 的契約更新。
- 前端多出的約 184 KB（gzip）幾乎都來自 React 和 UI SDK。如果之後在意首次載入速度，可以把頁首以外的玻璃元件改成在捲到可見範圍時才載入。
