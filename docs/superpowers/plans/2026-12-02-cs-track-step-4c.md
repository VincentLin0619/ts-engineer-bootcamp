# 電腦科學副線第 3–5 批（CS 13–21）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 寫完副線剩下的九課 CS 13–21，分三批、三個疊在一起的 PR：第 3 批 CS 13–15、第 4 批 CS 16–18、第 5 批 CS 19–21。

**Architecture:** 純內容工作。網站、學習模式、`tsconfig.json` 已經認得 `cs/` 的練習；頁尾的「接著讀」由 `csNextStep` 自動算出。分支 `docs/cs-13-15` 疊在 `docs/cs-10-12`（PR #13）上，`docs/cs-16-18` 疊在 `docs/cs-13-15` 上，`docs/cs-19-21` 疊在 `docs/cs-16-18` 上。九課可以同時撰寫：每課只動自己的資料夾，名詞表、入口文件與提交由主持的人統一處理。

**Tech Stack:** Markdown、Mermaid、TypeScript、`bun:test`、`bun:sqlite`（CS 19）。

**Spec:** `docs/superpowers/specs/2026-12-02-cs-track-and-rust-course-design.md`（課程清單 CS 13–21）

## Global Constraints

- 段落、標題、引言行、白話規則、名詞表格式依 `docs/cs-authoring-guide.md`；練習格式依 `docs/lesson-authoring-guide.md` 第 7 節；口吻、篇幅、表格與練習段落的寫法比照 CS 10–12。
- 學員會的東西以撰寫規範第 9 節為準，只能假設「建議在 Day NN 之後」的 Day 01–NN，加上 CS 00 到前一課：
  - 任何一課都不可用：`??`、`continue`、迴圈裡的 `break`（`switch` 裡的可以）、`.entries()`、tuple 型別（用物件代替）。
  - `class`、`new`、`#` 私有成員：CS 14 起（Day 08）。`extends`、自訂錯誤類別：CS 15 起（Day 10）。
  - `async`／`await`、`Promise.all`、型別守衛 `value is`：CS 17 起（Day 11）。課文沒教過 `.then`、`new Promise`，不要用。
  - SQL、`bun:sqlite`：CS 19 起（Day 12）。`URL`、`fetch`：Day 14 才教，CS 20 不用。
  - 泛型、discriminated union 的型別縮小、工具型別（`Record` 等）、`never` 窮盡檢查：只有 CS 21（Day 17）。在這之前，樹狀資料用「同一種物件型別加選用屬性」表示，例如 `{ op: "+" | "num"; value: number; left?: Node; right?: Node }`，用 `if (node.left !== undefined)` 縮小。
  - `Map`／`Set`（CS 10）、`%`、`charCodeAt`、陣列 `slice`（CS 12）、佇列的隊頭索引（CS 11）都可以直接用。
  - 用到還沒教的語法（例如 index signature `{ [key: string]: unknown }`、`Array.isArray`、`in`），在課文裡先教，練習說明再提醒一次。
- 用索引取值時型別會多一個 `undefined`（`noUncheckedIndexedAccess`）：題目說明要提示「先存進變數，再用 `if` 檢查」；空陣列要寫明型別，例如 `const result: string[] = []`。照提示寫出的自然解法必須能通過 `bun check`。
- 每課 2 個必修＋1 個加練；README「練習」段落的中文題目說明與檔案裡的英文註解一字不差地對應要求。測試檢查的每一個行為（空陣列、找不到、重複、不改動輸入、丟出錯誤時的狀態）都要寫在說明裡。
- 測試不量時間；要看步驟數時由函式回傳，測試比對確切數字。要求「不可用某個內建方法」或「要用遞迴」時，用 `String(fn)` 檢查原始碼，並且先成功呼叫一次函式，確保未作答時一定失敗。測試不可洩漏延伸挑戰的答案。
- 每課至少 2 張 Mermaid 圖，每張 ≤ 12 個節點，節點文字用雙引號，箭頭加標籤（分岔的箭頭一定要有文字，闖關才有鑑別度）。
- 粗體結尾的 `**` 前面不可以是全形標點或 `）`（後面接中文字時 CommonMark 不會變成粗體）：把標點移到 `**` 外面。
- 課文裡的每段程式都在 scratchpad 實際執行過，輸出與課文一致；數值實際算過；年份、人名、論文名用網路查證，查不到的寧可不寫。不要說前面的課講過它沒講過的東西。
- 不改 Day 01–17 課文；不加任何套件。
- `bun run verify`、`bun run site:check`、`bun run site:build` 通過；`bun test cs/NN` 未作答必須失敗。

## Review Focus

- 練習只用到學員在那個時間點已學的語法，新工具在課文裡先教過；參考解答也一樣。
- 中文題目說明與英文註解一致，測試檢查的行為都寫出來；照提示寫的自然解法能通過型別檢查。
- 頁尾「接著讀」與 README「下一課」一致：CS 12 → CS 13、CS 13 → Day 08、CS 14 → Day 10、CS 15 → CS 16、CS 16 → Day 11、CS 17 → CS 18、CS 18 → Day 12、CS 19 → Day 13、CS 20 → Day 14、CS 21 → `ROADMAP.md`。
- 名詞表的解釋不引用還沒教的名詞，也不重複已經收錄的名詞（例如 CS 05 的編譯、直譯、靜態型別、垃圾回收）。

---

## 第 3 批：CS 13–15（分支 `docs/cs-13-15`）

### Task 1: CS 13 編譯器在做什麼（Day 07 之後，約 55 分鐘）

**Files:** Create `cs/13-how-compilers-work/`（README、`exercises/`、`solutions/`：01-tokenize、02-syntax-tree、03-calculator）

比喻一路用「讀懂一句話」：先斷詞，再分析句子結構（主詞、動詞），最後檢查意思通不通（「我喝了一張桌子」文法對、意思不對）。

1. 從文字到執行：`bun run` 拿到的是一段文字。流水線：tokenizer → parser → 型別檢查 → 產生程式或直接執行。接 CS 05 的編譯與直譯、Day 01 的 `bun run` 與 `bun check`。
2. Tokenizer（詞法分析）：把 `const total = price * 2;` 切成 token 表（種類、文字）；空白與註解丟掉。
3. Parser 與抽象語法樹（AST）：`1 + 2 * 3` 的樹；運算優先順序就是樹的形狀；括號改變樹。語法錯誤在這一步被抓到。
4. 型別檢查：在樹上由下往上算出每個節點的型別；TS 檢查完把型別擦掉再執行（Bun 直接拿掉型別），所以型別錯誤不會讓 `bun run` 停下來。
5. 讀懂錯誤訊息：`檔案:行:欄`、錯誤代碼（TS2322 等）、訊息裡誰是「給的」誰是「要的」；先修第一個錯誤；語法錯誤與型別錯誤的差別。實際用 `bun check` 跑出兩三個錯誤貼進課文。
6. 直譯器與編譯器：直接在樹上算出答案就是直譯器（練習 3 的計算機）；JavaScript 引擎（Bun 用 JavaScriptCore）先直譯，常跑的程式再即時編譯（JIT）。

練習（AST 用同一種物件型別加選用屬性，不用 discriminated union）：

- 01 `type Token = { kind: "number" | "operator" | "paren"; text: string }`：`isDigit(char)`；`tokenize(source)`：支援多位數整數、`+ - * /`、括號，略過空白，遇到其他字元丟出含位置的錯誤（訊息格式寫明）；`countTokens(source, kind)`。
- 02 `type SyntaxNode = { kind: "number" | "+" | "-" | "*" | "/"; value: number; left?: SyntaxNode; right?: SyntaxNode }`（number 節點用 `value`，運算節點的 `value` 寫 0 且有 `left`、`right`）：`evaluate(node)`（遞迴）、`countNodes(node)`、`toText(node)`（每個運算都加括號，例如 `(1 + (2 * 3))`）。
- 03（加練）用遞迴下降寫 parser：`parse(tokens)` 支援先乘除後加減、左結合、括號；檔案提供游標物件與讀取下一個 token 的輔助函式，學員寫 `parseSum`／`parseProduct`／`parseAtom`；`calculate(source)` = tokenize → parse → evaluate。語法錯誤丟出錯誤（訊息寫明）。

這門課裡：Day 01 `bun check` 的錯誤訊息、Day 07 strict 擋下的錯誤、CS 05 編譯與直譯、CS 08 遞迴、CS 11 堆疊（括號）。到了 Rust：`rustc` 的錯誤訊息格式（`error[E0308]: mismatched types`、`-->` 位置、`rustc --explain`），Rust 先編譯成機器碼才能執行。學術背景（查證）：Grace Hopper 1952 年的 A-0 與「compiler」一詞、John Backus 團隊 1957 年的 FORTRAN、ALGOL 60 報告用 BNF 描述語法。選讀：Robert Nystrom《Crafting Interpreters》第 4–7 章（英文，免費線上版）、TypeScript AST Viewer（英文工具）。

### Task 2: CS 14 型別系統的原理（Day 09 之後，約 50 分鐘）

**Files:** Create `cs/14-type-systems/`（01-types-as-sets、02-runtime-checks、03-mini-type-checker）

比喻：型別是一份「哪些值可以進來」的名單（像活動的報名資格），一路用名單的大小與包含關係講。

1. 型別就是集合：`boolean` 兩個值、`string` 無限多、literal type 一個值、union 是聯集、`unknown` 是全部、`never` 是空集合；assignable 就是「名單 A 的每個人都在名單 B 裡」。圖：巢狀子圖表示包含關係。
2. 靜態與動態：檢查發生在執行前還是執行時（接 CS 05）；JavaScript 的值在執行時帶著自己的型別標籤（`typeof`，含 `typeof null === "object"` 的歷史錯誤）；隱含轉型（`"5" * 2`）與強弱型別。
3. 型別推論：`const` 與 `let` 推論出的型別不同、回傳型別推論、`as const`（接 Day 07）。
4. 子型別：literal 是 `string` 的子型別；屬性比較多的物件可以放進要求屬性比較少的地方；Day 09 的 `implements`。
5. 結構型別與名目型別：TS 只看形狀，不看名字（沒寫 `implements` 的類別也能當成介面用，實際示範）；Java、Rust 看名字。
6. TS 型別檢查的漏洞：`any`、`as`、陣列的共變（`Dog[]` 當成 `Animal[]` 再 push 一隻貓）、型別在執行時被擦掉，所以外面進來的資料要在執行時檢查（接 Day 06 的 `unknown` 錯誤、預告 Day 11、Day 15）。

練習：

- 01 型別用「允許的值」組成的陣列表示（例如 `["low", "medium", "high"]`）：`unionOf(a, b)`（不重複，先 a 的順序再補 b 的新值）、`intersectionOf(a, b)`、`isAssignable(source, target)`（source 的每個值都在 target 裡；空陣列就是 `never`，可以放進任何型別）。
- 02 `typeTag(value: unknown)`：回傳 `"null"`、`"array"`（教 `Array.isArray`）或 `typeof` 的結果；`type Field = { name: string; type: "string" | "number" | "boolean" }`、`matchesShape(value: unknown, fields)`：是物件、不是 `null`、每個欄位都在且 `typeof` 相符（教 index signature 與「先檢查再用 `as`」）；`findInvalid(values, fields)` 回傳不符合的位置。
- 03（加練）迷你型別檢查器：`type Expr = { kind: "number" | "string" | "boolean" | "add" | "equals" | "if"; value?: number | string | boolean; args?: Expr[] }`，`typeOf(expr)` 回傳 `"number" | "string" | "boolean"`：`add` 兩邊同為數字或同為字串；`equals` 兩邊同型別、結果是 boolean；`if` 條件是 boolean、兩個分支同型別。違反規則丟出錯誤（訊息格式寫明）。接 CS 13 的語法樹。

這門課裡：Day 02 union 與 literal type、Day 04 `readonly`、Day 06 `catch` 的 `unknown`、Day 07 `any`／`unknown`／`as`／`as const`、Day 09 介面與 `implements`。到了 Rust：名目型別（`struct Meters(f64)`）、trait 要明寫 `impl`、推論（`let mut v = Vec::new(); v.push(1);`）、沒有 `any` 也沒有 `null`、`unsafe` 是唯一明寫的出口。學術背景（查證）：Bertrand Russell 1908 年的型別論、Alonzo Church 1940 年的簡單型別 λ 演算、Robin Milner 1978 年的論文與「well-typed programs cannot go wrong」。選讀：TypeScript Handbook〈Type Compatibility〉（英文）、Luca Cardelli〈Type Systems〉（英文）。

### Task 3: CS 15 程式設計典範（Day 10 之後，約 50 分鐘）

**Files:** Create `cs/15-programming-paradigms/`（01-three-styles、02-higher-order-functions、03-closures-and-objects）

比喻：同一家手搖飲店的三種經營方式：照 SOP 一步一步做（命令式）、店裡每個角色管好自己的東西並互相傳話（物件導向）、每個工作站是一台機器，放進材料就產出成品、不碰其他東西（函數式）。

1. 典範是什麼：解題的思考方式，不是語言；TS 三種都能寫。
2. 命令式：一步一步改變狀態；Day 03 的迴圈；接 CS 04（CPU 一次一個指令）。宣告式對照（告訴電腦要什麼，而不是怎麼做；SQL 預告）。
3. 物件導向：把資料和操作它的方法包在一起；封裝、多型、繼承與組合（接 Day 08–10）。
4. 函數式：純函式（同樣輸入同樣輸出、沒有副作用）、不可變（Day 04）、函式是值、高階函式（`map`／`filter`／`reduce` 收函式；函式也能回傳函式）。
5. closure：函式記得它被建立時周圍的變數（接 Day 03 作用域）；`makeCounter` 範例；closure 和 `#` 私有成員都能藏資料。
6. 混著用：什麼時候用哪一種（有狀態的服務用物件，資料轉換用函數式）；副作用集中在邊緣（接 Day 10 分層）。

練習：

- 01 同一件事三種寫法：`sumOfEvenSquaresLoop(values)`（用 `for`，不可用 `map`／`filter`／`reduce`）、`sumOfEvenSquaresChain(values)`（用 `filter`／`map`／`reduce`，不可用 `for`／`while`）、`completeTodo(todos, id)`（純函式：回傳新陣列，原陣列和原物件都不動）。
- 02 高階函式：`applyTwice(fn, value)`、`compose(f, g)`（回傳先 g 後 f 的新函式，順序寫明）、`makeMultiplier(factor)`、`pipeline(value, steps)`（依序套用，空陣列回傳原值）。型別都用 `(value: number) => number`。
- 03（加練）同一張悠遊卡寫兩次：`class EasyCard`（`#balance`、`topUp`、`pay`、`balance` getter；餘額不足丟出錯誤且餘額不變）與 `createEasyCard(initial)`（closure 版，回傳 `{ topUp, pay, balance }` 三個函式），通過同一組測試；`memoize(fn)` 用 `Map` 快取，回傳的函式另外提供 `calls()` 告訴你原函式真的被呼叫幾次（介面寫明）。

這門課裡：Day 03 作用域與箭頭函式、Day 04 `map`／`filter`／`reduce` 與不可變更新、Day 08 `#` 私有成員、Day 09 多型、Day 10 組合與分層。到了 Rust：closure `|x| x * 2`、iterator 串接（`.iter().filter().map().sum()`）與零成本抽象、沒有繼承只有 trait 與組合、變數預設不可變。學術背景（查證）：Church 1936 年的 λ 演算、John McCarthy 1958 年的 Lisp、Dahl 與 Nygaard 的 Simula 67、Alan Kay 與 Smalltalk、John Backus 1977 年圖靈獎演講〈Can Programming Be Liberated from the von Neumann Style?〉、Peter Landin 1964 年提出 closure。選讀：Marijn Haverbeke《Eloquent JavaScript》第 5 章（英文，免費線上版）。

## 第 4 批：CS 16–18（分支 `docs/cs-16-18`）

### Task 4: CS 16 樹與圖（Day 10 之後，約 55 分鐘）

**Files:** Create `cs/16-trees-and-graphs/`（01-binary-search-tree、02-graph-search、03-folder-tree）

比喻：樹用電腦裡的資料夾（接 CS 04 的路徑）；圖用台北捷運路網。

1. 樹：根、子節點、葉；資料夾、CS 13 的語法樹、公司組織圖；樹的高度。
2. 二元搜尋樹：左邊都比較小、右邊都比較大；搜尋與插入沿著一條路往下，平衡時 O(log n)，排成一條線時退化成 O(n)（接 CS 09 鏈結串列）；平衡樹只提名字。
3. 走訪：前序、中序（二元搜尋樹的中序就是排好的順序）、後序（接 CS 11 後序運算式）；用遞迴（CS 08）。
4. 圖：節點與邊、有向與無向、加權；捷運站與路線；用相鄰串列表示（`Map<string, string[]>`，接 CS 10），和相鄰矩陣比較。
5. 廣度優先搜尋：一圈一圈往外找，用佇列（CS 11）與「去過的站」`Set`；找到最少轉乘站數。
6. 深度優先搜尋：一路走到底再回頭，用遞迴或堆疊；用途：找得到嗎、有沒有環。最短路徑（Dijkstra）只提名字。

練習（節點用 `type TreeNode = { value: number; left: TreeNode | undefined; right: TreeNode | undefined }`，邊用物件不用 tuple）：

- 01 `insert(root, value)`（回傳根；`root` 是 `undefined` 時建立新節點；重複的值不放；會改動傳入的樹，寫明）、`contains(root, value)`、`inOrder(root)`、`height(root)`（空樹 0、一個節點 1）。
- 02 `type Edge = { from: string; to: string }`：`buildGraph(edges)`（無向，相鄰站依加入順序，不重複）、`fewestStops(graph, start, goal)`（BFS，回傳經過的邊數，同一站 0，到不了 −1；佇列用隊頭索引，不可用 `shift`）、`reachableFrom(graph, start)`（DFS 順序，寫明先走相鄰串列裡的第一個）。
- 03（加練）`type Folder = { name: string; children: Folder[] }`：`listPaths(root)`（前序，路徑用 `/` 連接）、`levels(root)`（BFS，每一層一個陣列）、`countFiles(root)`（沒有 children 的算檔案）。

到了 Rust：遞迴的樹要用 `Option<Box<Node>>`（CS 17 會說明為什麼）、標準函式庫的 `BTreeMap`（CS 19 的 B-tree）、`HashMap<String, Vec<String>>` 當相鄰串列。學術背景（查證）：Euler 1736 年的柯尼斯堡七橋問題、Edward Moore 1959 年發表的 BFS（迷宮最短路徑）、Dijkstra 1959 年的最短路徑演算法、二元搜尋樹在 1960 年前後由數人各自提出。選讀：VisuAlgo 的 BST 與圖走訪動畫（英文）。

### Task 5: CS 17 記憶體管理（Day 11 之後，約 50 分鐘）

**Files:** Create `cs/17-memory-management/`（01-allocator、02-garbage-collector、03-ownership）

比喻：書桌與圖書館書庫。書桌（stack）小、快、做完一件事就清空；書庫（heap）大，借書要登記、看完要還。手動管理是自己記得還書；垃圾回收是館員定期巡視，把沒人在看的書收回；所有權是每本書只登記在一個人名下，那個人離開就自動還書。

1. 程式的記憶體分區：stack 放每次函式呼叫的區域變數（接 Day 03、CS 08、CS 11 的 call stack），heap 放物件與陣列；變數裡存的是參考（接 Day 04、CS 09）。
2. 配置與釋放：要一塊空間、用完還回去；碎片化。
3. 手動管理（C 的 `malloc`／`free`）：忘了還（記憶體洩漏）、還了又用（use-after-free）、還兩次；這類錯誤占大型軟體安全漏洞的大宗（查證 Microsoft 與 Chromium 約 70% 的數字）。
4. 垃圾回收：參考計數（循環參考收不回）、標記清除（從根出發走得到的留下，接 CS 16 的圖走訪）；JavaScript 引擎自動做；暫停與分代只提概念。
5. JavaScript 裡的記憶體洩漏：一直變大的陣列或 `Map`、closure 抓住大物件（接 CS 15）、忘了清掉的計時器。
6. 所有權（Rust 預告）：每個值只有一個擁有者、擁有者離開作用域就釋放、移交（move）之後原本的變數不能再用、借用。

練習：

- 01 記憶體是 `boolean[]`（`true` 代表被占用）：`allocate(cells, size)`（first-fit，找到第一段夠長的空位，標成占用，回傳開頭位置；找不到回傳 −1；會改動 `cells`，寫明）、`release(cells, start, size)`、`largestFreeBlock(cells)`（說明碎片化：總空位夠，卻放不下）。
- 02 `type HeapObject = { id: string; refs: string[] }`：`reachable(objects, roots)`（標記：從根走得到的 id，依第一次走到的順序）、`collectGarbage(objects, roots)`（清除：回傳活下來的物件陣列與被回收的 id，形狀寫明）、`referenceCounts(objects)`（`Map`，示範循環參考的計數永遠不是 0）。
- 03（加練）模擬所有權：`type Step = { action: "create" | "move" | "use" | "end"; name: string; to?: string }`，`checkOwnership(steps)` 回傳錯誤訊息陣列（使用已移交的變數、使用不存在的變數；訊息格式寫明），`dropOrder(steps)` 回傳作用域結束時被釋放的順序（還擁有值的變數，依建立的相反順序；被移走的不釋放）。

到了 Rust：`String` 的 move、`drop` 自動呼叫、`&` 借用、`Box` 放 heap、沒有垃圾回收也不用手動 `free`。學術背景（查證）：McCarthy 1960 年為 Lisp 發明垃圾回收、George Collins 1960 年的參考計數、Rust 的所有權受到 Cyclone 等研究語言影響。選讀：Rust Book 第 4 章〈Understanding Ownership〉（英文，有中文社群翻譯可附）、MDN〈Memory management〉（英文）。

### Task 6: CS 18 並行（Day 11 之後，約 55 分鐘）

**Files:** Create `cs/18-concurrency/`（01-race-condition、02-lock、03-deadlock）

比喻：餐廳廚房。廚房是行程（process），廚師是執行緒（thread），共用的冰箱與砧板是共享的記憶體，一次只能一個人拿的鑰匙是鎖，兩個廚師各拿一樣工具等對方先放手就是死結。

1. 並行與平行：一個人輪流做很多事（並行）與很多人同時做（平行）；多核心 CPU。
2. 行程與執行緒：接 CS 04 的行程；執行緒共用同一個行程的記憶體；切換有成本。
3. 排程：作業系統輪流讓執行緒用 CPU（時間片段），什麼時候被切換你決定不了。
4. 競態條件：`count = count + 1` 其實是「讀、加、寫」三步；兩個執行緒交錯時會少加（用表格逐步列出）；搶演唱會門票、銀行帳戶的例子。
5. 鎖與死結：鎖讓一段程式一次只有一個執行緒能進去；死結的四個條件（查證 Coffman 1971）與解法：大家依同樣的順序拿鎖。
6. event loop 在哪裡：JavaScript 的程式只有一個執行緒，所以沒有「同時改同一個變數」；但 `await` 中間別的工作可以插進來，「先檢查再動作」照樣出錯（實際跑一段 `withdraw` 範例，用 `Bun.sleep`，輸出貼進課文）；Bun 與瀏覽器的 Worker 才是真的多執行緒。

練習（用確定的排程模擬，不用真的執行緒）：

- 01 兩個執行緒 A、B 各做一次 `count = count + 1`，每次分成「讀進自己的暫存」與「寫回暫存 + 1」兩步：`runSchedule(schedule)`（字串由 `A`／`B` 組成，各兩個，回傳最後的 `count`，例如 `"AABB"` → 2、`"ABAB"` → 1）、`interleavings(a, b)`（所有由 a 個 A、b 個 B 組成的字串，依字母順序，用遞迴）、`possibleResults()`（所有排程的結果，不重複、由小到大）。
- 02 加上鎖：每個執行緒的步驟是「上鎖、讀、寫、解鎖」；`runWithLock(schedule)` 回傳 `{ count, waits }`：輪到的執行緒下一步是上鎖而鎖在別人手上，就等待（`waits` 加一，不前進）；已經做完的執行緒輪到時什麼都不做。規則逐條寫明。
- 03（加練）`type Wait = { thread: string; waitsFor: string }`（「誰在等誰手上的鎖」）：`findDeadlock(waits)` 找出等待的環（回傳環上的執行緒，從字母最小的開始；沒有環回傳空陣列；接 CS 16 的 DFS）；`isSafeOrder(plans)`：每個執行緒拿鎖的順序都依同一個全域順序（例如字母順序）時回傳 `true`。

到了 Rust：`std::thread::spawn`、`Arc<Mutex<T>>`、編譯器在編譯時就擋下資料競爭（`Send`／`Sync`）、死結仍然可能發生。學術背景（查證）：Dijkstra 1965 年的號誌（semaphore）與哲學家用餐問題、Coffman 等人 1971 年歸納的死結條件、Therac-25 放射治療機的競態條件事故（1985–1987）。選讀：Operating Systems: Three Easy Pieces 的 Concurrency 章節（英文，免費線上版）。

## 第 5 批：CS 19–21（分支 `docs/cs-19-21`）

### Task 7: CS 19 資料庫原理（Day 12 之後，約 50 分鐘）

**Files:** Create `cs/19-how-databases-work/`（01-index、02-transaction、03-b-tree）

比喻：索引用書本最後面的「索引」頁；交易用銀行轉帳。

1. 為什麼不用 JSON 檔：Day 11 的檔案存法要整份讀寫、同時寫會壞掉；資料庫幫你處理查詢、並行與當機。
2. 沒有索引時：從第一列看到最後一列（全表掃描，O(n)）；用 `EXPLAIN QUERY PLAN` 實際看 SQLite 怎麼找。
3. 索引與 B-tree：硬碟一次讀一整頁（接 CS 00 的儲存裝置）；二元搜尋樹太高，B-tree 一個節點放很多個 key，一百萬筆只要三四層（實際算）；建立索引後 `EXPLAIN QUERY PLAN` 變成 SEARCH。索引的代價：寫入變慢、占空間。
4. 交易：轉帳要「扣款」與「入帳」一起成功或一起失敗；`BEGIN`／`COMMIT`／`ROLLBACK`；`bun:sqlite` 的 `db.transaction()`。
5. ACID：四個字母各用轉帳說明；持久性靠先寫日誌（WAL）只提概念；隔離等級只提名字。

練習（`bun:sqlite`，`new Database(":memory:")`）：

- 01 `queryPlan(db, sql)` 回傳 `EXPLAIN QUERY PLAN` 每一列的 `detail` 文字；`addTitleIndex(db)` 建立索引；`btreeHeight(rows, keysPerNode)`（最少要幾層，`keysPerNode ** 層數 >= rows`，0 筆是 0 層）。測試只檢查 `SCAN` 開頭與含 `USING INDEX`／`USING COVERING INDEX`，相容不同 SQLite 版本的文字。
- 02 帳戶資料表：`transfer(db, from, to, amount)`：用 `db.transaction`，餘額不足或帳戶不存在丟出錯誤（訊息寫明），失敗時兩個帳戶都不變；`transferAll(db, transfers)`：全部成功或全部不做。
- 03（加練）`type BTreeNode = { keys: number[]; children: BTreeNode[] }`（葉節點 children 是空陣列）：`search(node, key)` 回傳 `{ found, nodesVisited }`、`inOrderKeys(node)`、`rangeCount(node, low, high)`。

到了 Rust：R14 的 SQLite、交易物件離開作用域沒 commit 就自動 rollback（接 CS 17 的 drop）、`BTreeMap`。學術背景（查證）：Edgar Codd 1970 年的關聯式模型論文、Rudolf Bayer 與 Edward McCreight 在 Boeing 提出 B-tree（1970 年發表、1972 年論文）、Jim Gray 的交易研究、Härder 與 Reuter 1983 年提出 ACID 一詞、D. Richard Hipp 2000 年的 SQLite。選讀：SQLite 官方〈Query Planning〉（英文）、Use The Index, Luke（英文，免費線上版）。

### Task 8: CS 20 網路（Day 13 之後，約 55 分鐘）

**Files:** Create `cs/20-networking/`（01-dns、02-packets、03-raw-http）

比喻：寄包裹。HTTP 是信的內容，TCP 是掛號（保證送到、照順序、少了會補寄），IP 是地址與郵局轉運，DNS 是查通訊錄把店名換成地址，TLS 是只有收件人打得開的上鎖箱子。

1. 打開網址時發生什麼事：總覽時序圖。
2. 分層：每一層只管自己的事，往下一層包一層信封；四層模型（應用、傳輸、網路、連結），OSI 七層只提名字。
3. DNS：網域名稱換成 IP；快取與 TTL；IPv4 與 IPv6 的地址長度（接 CS 01 位元）。
4. IP 與路由：資料切成封包、一站一站轉送，可能走不同的路、可能遺失。
5. TCP 與 UDP：三次握手、序號、重送、port；UDP 不保證但快（影音、遊戲、DNS）。
6. TLS 與 HTTPS：加密、憑證證明「你連到的真的是這個網站」；網址列的鎖頭。
7. HTTP 就是一段文字：Day 13 `curl -v` 看到的那段；`Content-Length` 算的是位元組（接 CS 02 UTF-8）。

練習：

- 01 `type DnsRecord = { name: string; type: "A" | "CNAME"; value: string }`：`resolve(records, name)`（跟著 CNAME 走到 A 記錄，回傳 IP；找不到丟出錯誤；超過 5 次跳轉當成迴圈丟出錯誤；訊息寫明）、`createCache()` 與 `resolveWithCache(cache, records, name)`（回傳 `{ ip, fromCache }`）。
- 02 `type Packet = { seq: number; data: string }`：`splitIntoPackets(message, size)`（`seq` 從 0 開始）、`reassemble(packets)`（亂序、重複都要處理）、`missingSeqs(packets, total)`（要重送的序號，由小到大）。
- 03（加練）`parseRequest(text)`：用 `\r\n` 切開請求行、標頭與 body，回傳 `{ method, path, headers, body }`（`headers` 是 `Map`，名稱轉小寫）；`buildResponse(status, reason, body)`：產生完整的回應文字，`Content-Length` 用 `new TextEncoder().encode(body).length` 算位元組（課文先教）。

到了 Rust：R16 用 `std::net::TcpListener` 自己讀寫這段 HTTP 文字。學術背景（查證）：1969 年 ARPANET、Vint Cerf 與 Bob Kahn 1974 年的 TCP 論文、1983 年 1 月 1 日 ARPANET 改用 TCP/IP、Paul Mockapetris 1983 年的 DNS、Tim Berners-Lee 1989 年在 CERN 提出 World Wide Web。選讀：Julia Evans 的網路漫畫（英文）、MDN〈How the web works〉（英文）。

### Task 9: CS 21 代數資料型別（Day 17 之後，約 50 分鐘）

**Files:** Create `cs/21-algebraic-data-types/`（01-product-and-sum、02-option-and-result、03-expression-tree）

比喻：手搖飲的點單。甜度 × 冰塊是「全部都要選」的組合（積型別），付款方式是「從幾種裡選一種」（和型別），選信用卡才需要卡號。

1. 積型別：物件要所有欄位都有；可能的值的數量相乘（boolean 和 boolean 有 4 種；5 種甜度 × 5 種冰塊 = 25）。
2. 和型別：union 是「其中一種」；數量相加；每一種可以帶不同的資料。
3. discriminated union 與 pattern matching：`kind` 欄位當標籤，`switch` 依標籤取出各自的資料（接 Day 17）；窮盡檢查用 `never`。
4. 讓不合法的狀態寫不出來：用 `{ done: boolean; doneAt?: string }` 會寫出「沒完成卻有完成時間」，改成和型別就不會（接 Todo）。
5. `Option` 與 `Result`：用型別表示「可能沒有」「可能失敗」，取代 `null` 與 `throw`（接 Day 06、Day 17 的 `Result`）。
6. 遞迴的和型別：CS 13 的語法樹終於能寫成正確的型別；CS 09 的鏈結串列。

練習：

- 01 `countCombinations(optionCounts)`（積：相乘，空陣列是 1）、`countChoices(optionCounts)`（和：相加，空陣列是 0）；`type Payment = { kind: "cash" } | { kind: "card"; last4: string } | { kind: "easycard"; cardId: string; balance: number }`，`describePayment(payment)`（文字格式寫明，用 `switch` 與 `never` 窮盡檢查）。
- 02 `type Option<T> = { kind: "some"; value: T } | { kind: "none" }`、`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E }`：`findFirst(values, predicate)`、`mapOption(option, fn)`、`unwrapOr(option, fallback)`、`parseQuantity(text)`（回傳 `Result<number, string>`，規則與錯誤訊息寫明）、`collectResults(results)`（全部成功回傳值的陣列，否則回傳第一個錯誤）。
- 03（加練）`type Expr = { kind: "num"; value: number } | { kind: "add" | "mul"; left: Expr; right: Expr } | { kind: "neg"; operand: Expr }`：`evaluate(expr)`、`show(expr)`（格式寫明）、`simplify(expr)`（`x + 0`、`x * 1`、`x * 0`、兩邊都是數字時直接算出來；規則逐條寫明）。

到了 Rust：`enum` 每一種可以帶資料、`match` 必須窮盡、`Option<T>` 與 `Result<T, E>`、`?`、Rust 沒有 `null`。學術背景（查證）：1970 年代的 ML 與 1980 年的 Hope 語言、Tony Hoare 2009 年稱 1965 年發明的 null 參考是「十億美元的錯誤」、Yaron Minsky 的「make illegal states unrepresentable」。選讀：Scott Wlaschin〈Designing with types〉系列（英文）、Rust Book 第 6 章（英文）。

---

## 每一課的步驟

- [ ] **Step 1:** 寫練習、測試、解答；`SOLUTIONS=1 bun test cs/NN` 全過，`bun test cs/NN` 全部失敗。
- [ ] **Step 2:** 寫 README；課文程式片段在 scratchpad 實際執行。
- [ ] **Step 3:** 驗證 Mermaid 能轉圖。
- [ ] **Step 4:** 事實查核：數值、年份與人名。
- [ ] **Step 5:** 名詞表與入口文件（主持的人統一做）：`GLOSSARY.md`、`README.md` 副線表格、前一課的「下一課」、相關 LeetCode 或 Day 的連結只加在 `cs/` 與 `leetcode/`。
- [ ] **Step 6:** `bun fmt cs GLOSSARY.md && bun run verify && bun run site:check && bun run site:build`。
- [ ] **Step 7: Commit**（每課一個 commit，入口文件一個 commit）。

## 每一批的收尾

- [ ] 全批審查（沒參與撰寫的審查者），依結果修正。
- [ ] 本機學習模式實測一課；390px 檢查新頁面無左右捲動。
- [ ] 推送，開 PR（base 是上一批的分支）。不合併，等學員說「合併」。
