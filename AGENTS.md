# 專案說明

這是一套三週的 TypeScript 入門課程，學員是這個 repo 的擁有者。課文與說明使用繁體中文（台灣習慣用語），程式碼註解一律使用英文。

- 課綱與使用方式：`README.md`
- 後續學習路線：`ROADMAP.md`
- 課程撰寫規範與 Todo 主線規格：`docs/lesson-authoring-guide.md`
- 網站動畫與插畫撰寫規範：`docs/animation-authoring-guide.md`
- LeetCode 副線撰寫規範：`docs/leetcode-authoring-guide.md`
- 電腦科學副線撰寫規範：`docs/cs-authoring-guide.md`；全站名詞表：`GLOSSARY.md`；整體規劃（含之後的 Rust 課）：`docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`
- 範本課程：`day-01-setup-variables-types/`

新增或修改任何一天的課程前，先讀 `docs/lesson-authoring-guide.md`。主線專案的型別與函式簽名以該文件第 8 節為準，不可自行更名。

## 工具與常用指令

一律使用 Bun（專案與 CI 使用 1.4.5），不使用 Node.js、npm、ts-node、jest、vite、express。

- `bun run <file>`：執行程式
- `bun test day-NN`、`bun test cs/NN`、`bun test leetcode/NNNN`：執行練習測試；未作答的練習會失敗，這是預期行為
- `SOLUTIONS=1 bun test`：用參考解答跑同一組測試，必須全部通過（內含 `Bun.serve` HTTP 測試，需允許本機 port 綁定）
- `bun check`：課程型別檢查
- `bunx biome check .`：lint，不可以有 error、warning、info
- `bun fmt`：排版（檢查用 `bun fmt --check`）
- `bun run verify`：一次跑完 `bun check`、`biome check .`、`bun fmt --check`、`SOLUTIONS=1 bun test`

課程本身不安裝外部套件。只用 Bun 內建功能（`bun:test`、`bun:sqlite`、`Bun.serve`、`Bun.file`、`Bun.markdown`、`Bun.build`）與 `node:` 標準模組。Bun 的 API 以 `node_modules/bun-types/docs/` 與 `node_modules/bun-types/bun.d.ts` 為準。

課程網站（`site/`）的例外只有兩組，都由 `Bun.build` 打包進前端；網站不得再加其他 runtime 套件：

- `animejs`：供動畫與圖解使用；API 以 `node_modules/animejs/dist/modules/` 的型別定義為準。
- Liquid Glass UI（玻璃控制元件）：`react`、`react-dom`、`@ui-sdk/core`、`@ui-sdk/react`，加上開發用的 `tailwindcss` 與 `bun-plugin-tailwind`。元件檔原封不動複製在 `site/src/client/liquid-glass/`（MIT，來源見該資料夾的 `LICENSE`），**不可修改**，只能透過文件寫明的 props、class 與 `--glass-tint` 調整；更新時從 <https://github.com/bilalgursen/liquid-glass> 整個資料夾重新複製。網站自己的程式碼透過 `#glass`（`site/src/client/glass/api.ts`）使用這些元件，實作在 `site/src/client/glass/index.tsx`。

## 課程網站

網址：<https://vincentlin0619.github.io/ts-engineer-bootcamp/>。推送到 `main` 後，`.github/workflows/pages.yml` 會依序執行 `bun run verify`、`bun run site:check`、`bun run site:build`，全部通過才部署到 GitHub Pages。

- `site/build.ts` 把每一課的 README、`cs/`、`leetcode/`、`ROADMAP.md` 與 `GLOSSARY.md` 轉成網頁，輸出到 `site/dist/`（不進 git）。
- 動畫場景在 `site/src/client/player/scenes/`，故事插畫場景在 `site/src/client/story/scenes/`，檔名等於場景 id。課文用一行 `> ▶ 動畫演示：[…](…#anim-<id>)` 嵌入。
- `bun site/check-scenes.ts [id…]`：驗證動畫與插畫場景。
- `bun run site:check`：產生場景索引並做網站型別檢查（網站本身與 `site/src/client/glass/` 各自一個 tsconfig，後者以函式庫原本的設定檢查 Liquid Glass UI）。
- `bun run site:build`：建置靜態網站。
- `bun run site:dev`：建置後在 `http://localhost:4321/` 預覽。
- `bun run study`：本機學習模式，`site/study.ts` 在 `127.0.0.1:4322` 提供網站與 API，讓練習段落的 Monaco 編輯器讀寫 `exercises/*.ts`、執行 `bun test`／`bun check`。安全規則（路徑白名單、token、Host/Origin 檢查）集中在 `site/src/study-api.ts`，修改時同步更新 `site/src/study-api.test.ts`。
- 每張 Mermaid 圖在網站上自動有逐步動畫（`site/src/client/diagram/`），說明可用 `%% step:` 改寫，見 `docs/animation-authoring-guide.md` 第 8 節。

## 協助學習與練習題原則

- 當使用者處理 `day-*/exercises/`、`cs/*/exercises/`、`leetcode/*/exercises/` 的練習題時，先確認使用者希望獲得「引導提示」還是「完整解答」，勿未經詢問直接代寫解答覆蓋練習檔。
- 解釋技術觀念時，對首次出現的專有名詞附上簡短清楚的中文說明，並對應 `GLOSSARY.md` 的用語。

## 修改課程或網站後的驗證清單

1. 對改過的資料夾執行 `docs/lesson-authoring-guide.md` 第 10 節的驗證指令。
2. 逐一執行改過的範例，確認輸出與課文一致。
3. 驗證改過的 Mermaid 圖能正常轉圖。
4. 改過課文、動畫或網站程式碼時，執行 `bun run site:check` 與 `bun run site:build`，確認型別與動畫標記都對得上。
5. 課綱有變動時同步更新 `README.md` 的課綱表格。
6. 送出變更前執行 `bun run verify`（以及網站相關變動時的 `bun run site:check`）。
