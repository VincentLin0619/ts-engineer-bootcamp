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

## 留給之後

- 若 `@ui-sdk/*` 脫離 beta，或函式庫發布新版，整個資料夾重新複製，再對照 `api.ts` 的契約更新。
- 前端多出的約 184 KB（gzip）幾乎都來自 React 和 UI SDK。如果之後在意首次載入速度，可以把頁首以外的玻璃元件改成在捲到可見範圍時才載入。
