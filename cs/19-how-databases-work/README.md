# CS 19 — 資料庫原理

> 電腦科學副線｜建議在 Day 12 之後｜約 50 分鐘

Day 12 把 Todo 存進 SQLite，用 `INSERT`、`SELECT` 做出 CRUD。但資料庫在背後替你做了什麼？這一課看兩件事：一是**找得快**，資料有一百萬筆也能一下子找到，靠的是索引與 B-tree；二是**不出錯**，做到一半當機也不會壞掉，靠的是交易與 ACID。這兩件事是後端面試最常問的資料庫題目，Rust 課存資料時也會再用到。

## 學習目標

完成這一課後，你能夠：

- 說出資料庫比 JSON 檔多處理了哪三件事：只讀寫需要的部分、很多人同時寫入、做到一半當機。
- 用 `EXPLAIN QUERY PLAN` 看出一句 `SELECT` 是從頭看到尾（SCAN）還是用了索引（SEARCH），並說出索引的代價。
- 說出 B-tree 為什麼比二元搜尋樹適合放在儲存裝置上，並算出一百萬筆要幾層。
- 用 `db.transaction()` 讓好幾個步驟一起成功或一起失敗。
- 用轉帳的例子說出 ACID 四個字母各代表什麼。

## 觀念說明

### 1. 為什麼不用 JSON 檔就好

Day 11 的 `JsonFileTodoRepository` 把所有待辦事項存成一個 JSON 檔。資料少的時候很好用，資料一多、使用的人一多，就會遇到三個問題：

- **整份讀、整份寫**：只想把一筆標成完成，也要把整個檔案讀進來、再整個寫回去。一萬筆資料，改一筆就要搬一萬筆。
- **同時寫會互相覆蓋**：Day 11 的常見錯誤表裡有一列「用 `Promise.all` 同時新增多筆之後，檔案裡少了資料」。兩件工作都先讀到舊的內容，各自加了一筆再寫回去，後寫的那個蓋掉先寫的。
- **寫到一半當機**：檔案寫到一半時停電，下次打開可能只剩半份 JSON，`JSON.parse` 直接失敗，所有資料都讀不出來。

下面這張圖是第二個問題：兩個程式幾乎同時新增一筆待辦事項。

> ▶ 插畫：[兩個程式同時讀、改、寫 todos.json，後寫的蓋掉先寫的](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/19-how-databases-work/#story-cs19-json-race)

```mermaid
sequenceDiagram
  participant A as 程式 A
  participant F as todos.json
  participant B as 程式 B
  A->>F: 讀出 2 筆
  B->>F: 讀出 2 筆
  A->>F: 寫回 3 筆（加了買牛奶）
  B->>F: 寫回 3 筆（加了寫作業）
  Note over F: 檔案裡只剩 3 筆，買牛奶不見了
```

重點：

- 兩個程式都沒有寫錯，問題出在「讀、改、寫」中間被別人插進來。這就是 CS 18 的競態條件。
- 資料庫把這三件事都包下來：只讀寫需要的那幾頁（第 3 節）；用交易讓同時寫入不會互相覆蓋（第 5、6 節）；用日誌讓當機後能復原（第 6 節）。

### 2. 沒有索引時：從第一列看到最後一列

想在一本 500 頁的書裡找「二分搜尋」出現在哪幾頁，最笨的方法是從第 1 頁翻到第 500 頁。資料庫沒有其他線索時也只能這樣做：從資料表的第一列看到最後一列，每一列都檢查一次 `WHERE` 的條件。這叫做**全表掃描（full table scan）**，資料有 n 列就要看 n 列，是 CS 07 的 O(n)。

同一句 SQL，資料庫可能有好幾種做法。負責挑做法的是資料庫裡的**查詢規劃器（query planner）**，它挑出來的做法叫做**查詢計畫（query plan）**。在 SQL 前面加上 `EXPLAIN QUERY PLAN`，SQLite 就不會真的執行那句 SQL，而是告訴你它打算怎麼做：

```ts
import { Database } from "bun:sqlite";

const db = new Database(":memory:");
db.run(`
  CREATE TABLE todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    priority TEXT NOT NULL
  )
`);

// Prints how SQLite plans to run `sql`. Nothing is run for real.
function showPlan(sql: string): void {
  const rows = db
    .query<{ detail: string }, []>(`EXPLAIN QUERY PLAN ${sql}`)
    .all();
  for (const row of rows) {
    console.log(row.detail);
  }
}

showPlan("SELECT id, title, done FROM todos WHERE title = ?");
showPlan("SELECT id, title, done FROM todos WHERE id = ?");
```

輸出：

```text
SCAN todos
SEARCH todos USING INTEGER PRIMARY KEY (rowid=?)
```

- **`SCAN todos`**：全表掃描，從第一列看到最後一列。
- **`SEARCH todos USING INTEGER PRIMARY KEY`**：用主鍵直接找到那一列，不用每一列都看。`rowid` 是 SQLite 替每一列編的號碼，`id INTEGER PRIMARY KEY` 這一欄就是它。Day 12 的 `findById` 就是這一種，下一節會說它為什麼快。

這段程式有兩個地方要說明：

- Day 12 說過 SQL 字串裡不可以出現 `${...}`。這裡是例外：接在一起的兩段都是**程式自己寫的 SQL**，不是使用者輸入的值。值仍然一律用 `?` 交給資料庫。
- `?` 在這裡不用給值，因為 SQLite 只是在想做法，沒有真的去找。

舊版的 SQLite 會把 `SCAN todos` 寫成 `SCAN TABLE todos`，意思一樣。

### 3. B-tree：又矮又胖的樹

書最後面的**索引**頁，把重要的詞照筆畫排好，每個詞後面寫著它在第幾頁。找「二分搜尋」時，先在排好的索引裡找到這個詞，再直接翻到那幾頁，不用整本翻。資料庫的**索引**（index）是同一個想法：把某一欄的值另外排好存一份，每個值旁邊記著它在資料表的哪一列。

排好的資料可以用 CS 12 的二分搜尋，每次丟掉一半，是 O(log n)。但資料庫的資料一直在變，如果用排好的陣列存，在中間插入一筆，後面的每一筆都要往後挪（CS 09）。所以資料庫用**樹**來存：CS 16 的二元搜尋樹插入時不用挪動別人，找東西也是沿著一條路往下走。

問題出在儲存裝置。CS 00 說過，記憶體大約比 SSD 快上千倍，所以從儲存裝置讀資料的次數越少越好。這裡再補一件新的事：儲存裝置每次讀寫的是一整塊，不是一個位元組。SQLite 配合這件事，把資料庫檔案切成一塊一塊的**頁（page）**，預設每頁 4,096 個位元組（約 4 KB），每次從檔案讀一整頁。

索引的樹裡，每個節點放的是排好的欄位值，例如標題，這些用來比大小、決定往哪走的值叫做 key（CS 10 用過這個詞）。二元搜尋樹的每個節點只放 1 個 key，往下走一層就可能要讀一頁。B-tree 的做法是：**一個節點就是一頁，一頁裡塞進幾十到幾百個 key**。100 個 key 把範圍切成 101 段，為了好算，當成一個節點能分出 100 條路：

| 每個節點能分出幾條路 | 1 層 | 2 層   | 3 層      | 4 層        | 一百萬筆要幾層 |
| -------------------- | ---- | ------ | --------- | ----------- | -------------- |
| 2（二元搜尋樹）      | 2    | 4      | 8         | 16          | 20             |
| 100（B-tree）        | 100  | 10,000 | 1,000,000 | 100,000,000 | 3              |

二元搜尋樹每多一層只多一倍，19 個 2 相乘是 524,288，還不到一百萬，要 20 層才夠（1,048,576）。B-tree 每多一層就多 100 倍，100 × 100 × 100 剛好是一百萬，3 層就夠了；資料再多 100 倍，也只多 1 層。

這不只是算出來的。用 `bun:sqlite` 實際放進一百萬筆待辦事項（標題是「待辦事項 1」到「待辦事項 1000000」），再替標題建立索引，索引的 B-tree 正好是 3 層，總共 6,845 頁，平均每頁放了大約 146 個 key。在索引裡找任何一個標題，最多讀 3 頁。

下面是一棵小小的 B-tree，每個節點放 1 到 3 個 key。節點裡的 key 由小到大排好；每兩個 key 之間有一條往下的路，通往介於兩者之間的 key：

> ▶ 插畫：[在 B-tree 裡找 25 和 42，都只看 3 個節點](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/19-how-databases-work/#story-cs19-btree-search)

```mermaid
flowchart TD
  R["40"] -->|"比 40 小"| L["15, 30"]
  R -->|"比 40 大"| M["60, 80"]
  L -->|"比 15 小"| L1["5, 10"]
  L -->|"15 到 30 之間"| L2["20, 25"]
  L -->|"比 30 大"| L3["33, 35"]
  M -->|"比 60 小"| M1["45, 50"]
  M -->|"60 到 80 之間"| M2["65, 70, 75"]
  M -->|"比 80 大"| M3["85, 90"]
```

重點：

- 找 25：40 比 25 大，往左；15 比 25 小、30 比 25 大，走中間；在 `20, 25` 裡找到。只看了 3 個節點。
- 找 42：40 比 42 小，往右；60 比 42 大，走最左邊；`45, 50` 裡沒有，而且它沒有下一層了，所以找不到。也是 3 個節點。
- 最下面一層的節點叫做**葉節點**（leaf，CS 16 的樹也這樣叫），它們全都在同一層。所以找不到的 key，以及在葉節點裡找到的 key，走的層數都一樣，最多就是樹的高度；在上面幾層就找到的 key（例如 40），會提早停下來。B-tree 在新增、刪除時會自動調整，一直保持葉節點都在同一層。

B-tree 的另一個好處是 key 一直是排好的。CS 10 的雜湊表只能回答「等於某個值的在哪裡」；B-tree 還能回答「標題在 A 到 C 之間的有哪些」，也能直接照順序讀出來，替 `ORDER BY` 省下排序的功夫。反過來，沒有能用的索引時，查詢計畫裡會出現 `USE TEMP B-TREE FOR ORDER BY`：SQLite 得臨時建一棵 B-tree，把結果排好才交給你。

SQLite 連資料表本身也存成一棵 B-tree，用 `id` 當 key 排好。所以 Day 12 用 `id INTEGER PRIMARY KEY` 找一列時，就算沒有另外建立索引，也是 SEARCH，不是 SCAN。

### 4. 建立索引，以及它的代價

建立索引的 SQL 是 `CREATE INDEX 索引名稱 ON 資料表 (欄)`。接著第 2 節的程式，在後面加上：

```ts
db.run("CREATE INDEX idx_todos_title ON todos (title)");

showPlan("SELECT id, title, done FROM todos WHERE title = ?");
showPlan("SELECT id, title FROM todos WHERE title = ?");
showPlan("SELECT id, title, done FROM todos WHERE priority = ?");
```

輸出：

```text
SEARCH todos USING INDEX idx_todos_title (title=?)
SEARCH todos USING COVERING INDEX idx_todos_title (title=?)
SCAN todos
```

- 第一句：同一個用 `title` 找的查詢，從 SCAN 變成 SEARCH。SQLite 先在索引的 B-tree 裡找到標題，拿到那一列的 `id`，再回資料表的 B-tree 取出 `done`。
- 第二句：只要 `id` 和 `title` 時，索引裡就已經有這兩欄，連資料表都不用回去翻，叫做**覆蓋索引（covering index）**。就像書的索引頁只寫了頁碼，而你要的剛好就是頁碼。
- 第三句：索引只建在 `title` 上，用 `priority` 找還是 SCAN。

查詢規劃器的判斷，畫成圖是這樣：

> ▶ 插畫：[查詢規劃器看有沒有索引，挑出 SCAN 或 SEARCH](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/19-how-databases-work/#story-cs19-query-planner)

```mermaid
flowchart TD
  A["SELECT ... WHERE 某一欄 = ?"] -->|"交給查詢規劃器"| B{"這一欄有索引嗎？"}
  B -->|"沒有"| C["SCAN<br/>從第一列看到最後一列"]
  B -->|"有"| D["SEARCH<br/>沿著索引的 B-tree 往下找"]
  D -->|"還要其他欄"| E["USING INDEX<br/>拿 id 回資料表取出那一列"]
  D -->|"索引裡就有需要的欄"| F["USING COVERING INDEX<br/>不用回資料表"]
```

索引不是免費的，有兩個代價：

- **寫入變慢**：每次 `INSERT`、`UPDATE`、`DELETE`，除了改資料表，還要更新每一個相關的索引。書改版時，內文改了，索引頁也得跟著改。
- **占空間**：上一節那一百萬筆的資料表占了 8,843 頁（約 36 MB），標題的索引另外占了 6,845 頁（約 28 MB）。

所以索引要建在**常常拿來找、拿來排序**的欄上，不是每一欄都建。拿不準的時候，就用 `EXPLAIN QUERY PLAN` 看看你的查詢到底有沒有用上索引。

### 5. 交易：轉帳要一起成功或一起失敗

小美要轉 300 元給阿明，銀行要做兩件事：小美的帳戶扣 300，阿明的帳戶加 300。如果扣完款、還沒入帳時系統當掉，300 元就憑空消失了。這兩件事必須**一起成功，或一起失敗**。

把好幾個步驟包成「一起成功或一起失敗」的一個單位，叫做**交易（transaction）**。SQL 用三個指令控制它：

- `BEGIN`：交易開始。之後的變更都先記著，還不算數。
- `COMMIT`：全部做完了，讓所有變更一起生效。
- `ROLLBACK`：中途出錯，取消這個交易裡的所有變更，回到 `BEGIN` 之前的樣子。

> ▶ 插畫：[小美轉 300 元給阿明：都成功就 COMMIT，出錯就 ROLLBACK](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/19-how-databases-work/#story-cs19-transaction)

```mermaid
flowchart TD
  A["BEGIN<br/>交易開始"] -->|"第一步"| B["小美的帳戶扣 300"]
  B -->|"成功"| C["阿明的帳戶加 300"]
  C -->|"成功"| D["COMMIT<br/>兩筆變更一起生效"]
  B -->|"出錯"| E["ROLLBACK<br/>回到 BEGIN 之前"]
  C -->|"出錯"| E
```

下面這段程式比較有交易和沒有交易的差別。先準備兩個帳戶，以及一個分兩步轉帳的函式 `move`；`crash` 是 `true` 時，它在兩步中間丟出錯誤，假裝出事了。另外兩個小幫手：`show` 把每個帳戶印成一行；`attempt` 執行一段程式，丟出錯誤時印出訊息：

```ts
import { Database } from "bun:sqlite";

const db = new Database(":memory:");
db.run(
  "CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER NOT NULL)",
);
const insert = db.query("INSERT INTO accounts (name, balance) VALUES (?, ?)");
insert.run("小美", 1000);
insert.run("阿明", 500);

const withdraw = db.query(
  "UPDATE accounts SET balance = balance - ? WHERE name = ?",
);
const deposit = db.query(
  "UPDATE accounts SET balance = balance + ? WHERE name = ?",
);

// Moves money in two steps. When `crash` is true, something goes wrong
// between the two steps.
function move(from: string, to: string, amount: number, crash: boolean): void {
  withdraw.run(amount, from);
  if (crash) {
    throw new Error("扣款之後、入帳之前出事了");
  }
  deposit.run(amount, to);
}

// Prints every account on one line.
function show(label: string): void {
  const rows = db
    .query<{ name: string; balance: number }, []>(
      "SELECT name, balance FROM accounts ORDER BY name",
    )
    .all();
  const text = rows.map((row) => `${row.name} ${row.balance}`).join("、");
  console.log(`${label}：${text}`);
}

// Runs `work` and prints the message when it throws.
function attempt(work: () => void): void {
  try {
    work();
  } catch (error) {
    if (error instanceof Error) {
      console.log(`錯誤：${error.message}`);
    }
  }
}
```

接著在同一個檔案後面，試兩種做法：

```ts
show("一開始");

// 1. No transaction: the withdrawal stays, the deposit never happens.
attempt(() => move("小美", "阿明", 300, true));
show("沒有交易");

// 2. db.transaction does BEGIN, COMMIT and ROLLBACK for you.
const safeMove = db.transaction(move);
attempt(() => safeMove("小美", "阿明", 300, true));
show("db.transaction 出錯");
safeMove("小美", "阿明", 300, false);
show("db.transaction 成功");
```

輸出：

```text
一開始：小美 1000、阿明 500
錯誤：扣款之後、入帳之前出事了
沒有交易：小美 700、阿明 500
錯誤：扣款之後、入帳之前出事了
db.transaction 出錯：小美 700、阿明 500
db.transaction 成功：小美 400、阿明 800
```

- **沒有交易**：小美少了 300，阿明沒有多。300 元不見了，而且之後再也找不回來。
- **`db.transaction(函式)`**：Bun 的 `bun:sqlite` 替你下 `BEGIN`、`COMMIT`、`ROLLBACK`。它回傳一個新的函式，呼叫時先 `BEGIN`，原本的函式順利做完就 `COMMIT`，丟出錯誤就 `ROLLBACK`，然後把錯誤照樣丟出來。所以出錯那一次，扣掉的錢回來了，帳戶維持 700 和 500。

使用 `db.transaction` 有兩件事要注意：

- **傳進去的函式不可以是 `async`**。Day 11 說過，呼叫 `async` 函式會立刻拿到 Promise，函式遇到 `await` 就暫停。`db.transaction` 看到函式已經回傳，就當它做完了而 `COMMIT`；`await` 之後的步驟都跑到交易外面，出錯也不會復原。`bun:sqlite` 本來就是同步的，交易裡用不到 `await`。
- **交易函式裡可以再呼叫另一個交易函式**。這時裡面那個會變成外面那個交易的一部分（SQLite 叫它 savepoint）：外面的交易最後失敗了，裡面已經做完的也一起復原。練習 2 的 `transferAll` 會用到這一點。

### 6. ACID：交易的四個保證

資料庫的交易有四個保證，取英文的第一個字母，合起來叫 **ACID**。用轉帳來說：

| 字母 | 英文        | 中文   | 用轉帳來說                                                          |
| ---- | ----------- | ------ | ------------------------------------------------------------------- |
| A    | Atomicity   | 原子性 | 扣款和入帳要嘛都做、要嘛都不做，不會只做一半                        |
| C    | Consistency | 一致性 | 交易前後都遵守規則：總金額不變，餘額不會是負的                      |
| I    | Isolation   | 隔離性 | 兩筆轉帳同時進行，誰也看不到對方做到一半的樣子                      |
| D    | Durability  | 持久性 | `COMMIT` 一回報成功，就算下一秒停電，重新開機後錢還是在阿明的帳戶裡 |

幾個補充：

- **一致性的規則可以寫進資料表**。例如 `balance INTEGER NOT NULL CHECK (balance >= 0)`，餘額變成負數的變更會被資料庫拒絕。
- **持久性靠的是先寫日誌**。資料庫在真正改資料之前，先把要做的事寫進一份**日誌（log）**，確定日誌已經存進儲存裝置，才回報 `COMMIT` 成功。當機重開之後，資料庫讀這份日誌：做完的交易補完，沒做完的復原。這叫做**先寫日誌（write-ahead logging，WAL）**。第 1 節「寫到一半當機」的問題，就是這樣解決的。
- **隔離性有不同的嚴格程度**，叫做**隔離等級（isolation level）**。SQL 標準定義了四種，由寬鬆到嚴格是 Read Uncommitted、Read Committed、Repeatable Read、Serializable。越嚴格越不會出現 CS 18 那種「讀、改、寫被插隊」的問題，但能同時進行的工作也越少。SQLite 的交易都是最嚴格的 Serializable：同一時間只讓一個交易寫入。

## 這門課裡哪裡出現過

- **Day 11 的 `JsonFileTodoRepository`**（`examples/todo/json-file-todo-repository.ts`）：每個動作都整份讀出、整份寫回。常見錯誤表裡「用 `Promise.all` 同時新增多筆之後，檔案裡少了資料」就是第 1 節的覆蓋問題。
- **Day 12 的 `SqliteTodoRepository`**（`examples/todo/sqlite-todo-repository.ts`）：`findById` 的 `WHERE id = ?` 用主鍵找，是 SEARCH；`findAll` 本來就要讀出每一列，是 SCAN。
- **Day 12 練習 3 的 `findTodosByPriority`**：`WHERE priority = ?` 是 SCAN，因為 `priority` 沒有索引。
- **CS 18 的競態條件與鎖**：SQLite 用鎖做到交易的隔離性。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/19
```

| 練習                                               | 內容                                               | 類型 |
| -------------------------------------------------- | -------------------------------------------------- | ---- |
| [`01-index.ts`](exercises/01-index.ts)             | 讀查詢計畫、建立索引、算出 B-tree 要幾層           | 必修 |
| [`02-transaction.ts`](exercises/02-transaction.ts) | 用 `db.transaction` 轉帳；好幾筆全部成功或全部不做 | 必修 |
| [`03-b-tree.ts`](exercises/03-b-tree.ts)           | 在 B-tree 裡找 key、照順序列出、數出範圍內有幾個   | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-index.ts`（必修）

用第 2 節的 `EXPLAIN QUERY PLAN` 和第 4 節的 `CREATE INDEX`。測試會先開一個新的 `:memory:` 資料庫，建立 Day 12 的 `todos` 資料表（`id`、`title`、`done`、`priority`），再呼叫 `queryPlan` 和 `addTitleIndex`。

- **`queryPlan(db, sql)`**：在 `sql` 前面加上 `"EXPLAIN QUERY PLAN "`，用 `db.query<{ detail: string }, []>(...).all()` 讀出每一列，依 SQLite 給的順序，回傳每一列的 `detail` 文字組成的陣列。`sql` 裡的 `?` 不用給值。這裡用樣板字串接起兩段 SQL 沒關係，因為 `sql` 是程式自己寫的，不是使用者的輸入。舊版 SQLite 會寫成 `SCAN TABLE todos`，測試兩種都接受。
- **`addTitleIndex(db)`**：用 `db.run(...)` 執行 `CREATE INDEX IF NOT EXISTS idx_todos_title ON todos (title)`，在 `todos` 的 `title` 欄建立名叫 `idx_todos_title` 的索引。呼叫兩次也不可以出錯。建立之後，用 `title` 找的查詢計畫會以 `SEARCH` 開頭。
- **`btreeHeight(rows, keysPerNode)`**：用第 3 節「100 個 key 當成分出 100 條路」的同一種簡化算法：每個節點分出 `keysPerNode` 條路，所以每往下一層，放得下的筆數就乘上 `keysPerNode`，一層比上一層寬 `keysPerNode` 倍。1 層放得下 `keysPerNode` 筆，2 層是 `keysPerNode × keysPerNode` 筆，依此類推。回傳放得下至少 `rows` 筆的最少層數。0 筆是 0 層；1 筆以上至少 1 層。`keysPerNode` 至少是 2。用迴圈乘：從「1 層、放得下 `keysPerNode` 筆」開始，只要還比 `rows` 少，就再乘一次 `keysPerNode`、層數加一。不要用 `Math.log`：CS 02 的浮點數誤差會讓 `btreeHeight(125, 5)` 算出 4，正確答案是 3。

### 練習 2：`02-transaction.ts`（必修）

用第 5 節的 `db.transaction` 做轉帳。測試會先開一個新的 `:memory:` 資料庫，建立 `accounts` 資料表：`name`（帳戶名字，主鍵）和 `balance`（餘額，整數，單位是元）。值一律用 `?` 交給資料庫。

- **`getBalance(db, name)`**：用 `SELECT balance FROM accounts WHERE name = ?` 和 `get()` 讀出餘額，列的型別是 `{ balance: number }`，寫法和 Day 12 一樣：`db.query<{ balance: number }, [string]>(...)`。沒有這個帳戶時回傳 `undefined`。記得：`get()` 找不到時回傳的是 `null`，這個函式要回傳的是 `undefined`。
- **`transfer(db, from, to, amount)`**：從 `from` 轉 `amount` 元給 `to`。把工作包進 `db.transaction(...)`，再呼叫它回傳的函式，測試會檢查有沒有用 `db.transaction`。在交易裡依序做這五步：
  1. `amount` 小於或等於 0：丟出 `Error("轉帳金額必須大於 0")`。
  2. 讀出 `from` 的餘額。沒有這個帳戶：丟出 ``Error(`找不到帳戶：${from}`)``。
  3. 餘額比 `amount` 少：丟出 ``Error(`餘額不足：${from} 只有 ${balance} 元`)``。餘額剛好等於 `amount` 就夠轉。
  4. 用 `UPDATE accounts SET balance = balance - ? WHERE name = ?` 從 `from` 扣款。
  5. 用 `UPDATE accounts SET balance = balance + ? WHERE name = ?` 替 `to` 入帳。`result.changes` 是 0 代表沒有 `to` 這個帳戶：丟出 ``Error(`找不到帳戶：${to}`)``。

  不管在哪一步丟出錯誤，兩個帳戶的餘額都要和呼叫之前一模一樣，就算第 4 步已經扣了款也一樣：交易會把它復原。丟出錯誤之後，資料庫已經不在交易中，下一筆轉帳可以照常進行。

- **`transferAll(db, transfers)`**：依序做完 `transfers` 裡的每一筆轉帳，而且整批是一個交易：全部成功，或全部不做。把「用迴圈對每一筆呼叫 `transfer`」包進 `db.transaction(...)`，再呼叫它回傳的函式，測試同樣會檢查。其中一筆失敗時，丟出和那一筆 `transfer` 一樣的錯誤，而且每個帳戶的餘額都要和呼叫 `transferAll` 之前一模一樣，連失敗那一筆之前已經成功的轉帳也要復原。丟出錯誤之後，資料庫已經不在交易中。空陣列什麼都不改，也不丟出錯誤。

### 練習 3：`03-b-tree.ts`（加練）

在第 3 節那種 B-tree 裡走一走。節點的型別是 `{ keys: number[]; children: BTreeNode[] }`：`keys` 由小到大排好，整棵樹裡不會有重複的 key；葉節點的 `children` 是空陣列；其他節點有 n 個 key 時就有 n + 1 個子節點，`children[i]` 裡的 key 都介於 `keys[i - 1]` 和 `keys[i]` 之間（`children[0]` 的都比 `keys[0]` 小，最後一個子節點的都比最後一個 key 大）。用索引讀出的 `keys[i]` 或 `children[i]` 型別會多一個 `undefined`：先存進變數，再用 `if (x !== undefined)` 檢查。三個函式都不可以改動傳進來的樹。

- **`search(node, key)`**：從 `node` 開始找 `key`，並數出看了幾個節點（`node` 本身算第一個）。在每個節點裡由左到右看它的 key：等於 `key` 就是找到了，停下來；第一個比 `key` 大的 key 在位置 `i`，就往下走到 `children[i]`；沒有任何一個比 `key` 大，就走到最後一個子節點。走到葉節點、裡面又沒有 `key` 時，停下來，表示找不到。可以用迴圈或遞迴（CS 08）。回傳 `{ found, nodesVisited }`。
- **`inOrderKeys(node)`**：用遞迴（CS 08）把樹裡的每一個 key 由小到大放進一個新的陣列回傳：對每個位置 `i`，先放 `children[i]` 裡的所有 key，再放 `keys[i]`；最後放最後一個子節點裡的所有 key。葉節點回傳自己 key 的複製。
- **`rangeCount(node, low, high)`**：數出樹裡有幾個 key 滿足 `low <= key <= high`（兩端都算）。`low` 比 `high` 大時回傳 0。

### 延伸挑戰（加練）

1. 用練習 1 的 `queryPlan` 看 Day 12 練習 3 的三句 SQL。替 `priority` 建一個索引，哪一句的計畫變了？
2. 練習 3 的 `rangeCount` 如果是先列出全部再數，不管範圍多小都要看過每一個 key。改寫它：整棵子樹都在範圍外時就不要走進去。
3. 在練習 2 的 `accounts` 資料表加上 `CHECK (balance >= 0)`，拿掉 `transfer` 的第 3 步，餘額不足時會發生什麼事？錯誤訊息變成什麼？餘額有沒有被改到？

## 面試會怎麼問

**問：資料庫的索引是什麼？為什麼能讓查詢變快？有什麼代價？**

回答重點：索引把某一欄的值另外排好存成一棵 B-tree，查詢時沿著樹往下找，O(log n)，不用全表掃描 O(n)。代價是占額外的空間，而且每次新增、修改、刪除都要同時更新索引，寫入變慢。所以只替常用來查詢或排序的欄建索引，並用 `EXPLAIN` 確認有用上。

**問：為什麼資料庫用 B-tree，不用二元搜尋樹或雜湊表？**

回答重點：資料在儲存裝置上，一次讀一整頁。B-tree 一個節點就是一頁，放很多個 key，樹很矮，一百萬筆只要三四層，讀的頁數少。二元搜尋樹一個節點一個 key，要二十層。雜湊表只能找「等於」，B-tree 的 key 排好了，還能做範圍查詢和排序。

**問：什麼是交易？ACID 分別代表什麼？**

回答重點：交易把好幾個操作包成一起成功或一起失敗的單位，例如轉帳的扣款和入帳。ACID 是原子性（全做或全不做）、一致性（前後都遵守規則）、隔離性（同時進行的交易互不干擾）、持久性（commit 之後當機也不會遺失，靠先寫日誌）。

## 到了 Rust

Rust 課的 R14 會把資料存進 SQLite，用的是 `rusqlite` 套件。交易的寫法像這樣（這是 Rust 的寫法，Rust 課會再教）：

```rust
let tx = conn.transaction()?;
tx.execute(
    "UPDATE accounts SET balance = balance - ?1 WHERE name = ?2",
    params![amount, from],
)?;
tx.execute(
    "UPDATE accounts SET balance = balance + ?1 WHERE name = ?2",
    params![amount, to],
)?;
tx.commit()?;
```

- 結尾的 `?` 是 Rust 處理錯誤的寫法：這一步出錯就立刻離開函式，把錯誤交給呼叫的人。
- 出錯提早離開時，`tx` 還沒 `commit` 就離開了作用域。CS 17 說過，Rust 的值離開作用域時會自動 drop；`rusqlite` 的交易被 drop 時，預設就是 rollback。所以**忘了處理錯誤也不會只做一半**，不用自己寫 `ROLLBACK`。

Rust 的標準函式庫也有一個用 B-tree 做的 `BTreeMap`。它和 CS 10 的雜湊表 `HashMap` 一樣用 key 找 value，但 key 一直是排好的：照順序讀出來就是由小到大，也能取出「某個範圍裡的 key」。需要照順序或找範圍時用 `BTreeMap`，只需要用 key 找東西時用 `HashMap`。

## 學術背景

Day 12 的資料表來自 IBM 研究員 Edgar F. Codd 在 1970 年發表的論文〈A Relational Model of Data for Large Shared Data Banks〉：他主張資料應該用表格表示，用的人只要說「要什麼」，不必知道資料在磁碟上怎麼放，這就是關聯式資料庫的起點，他在 1981 年得到圖靈獎。同一年，Rudolf Bayer 與 Edward McCreight 在美國波音公司的研究實驗室寫出 B-tree，1970 年 7 月以研究報告發表，1972 年正式刊登為論文〈Organization and Maintenance of Large Ordered Indexes〉；B 代表什麼，兩人從來沒有說清楚。交易的觀念主要來自 Jim Gray 的研究，他在 1998 年以「對資料庫與交易處理研究的開創性貢獻」得到圖靈獎。ACID 這個縮寫則是 Theo Härder 與 Andreas Reuter 在 1983 年的論文〈Principles of Transaction-Oriented Database Recovery〉裡提出的。這一課用的 SQLite，是 D. Richard Hipp 在 2000 年春天替美國海軍驅逐艦的損害管制系統寫的，同年 8 月釋出第一版，今天手機、瀏覽器裡都有它。

## 選讀

- SQLite 官方文件〈Query Planning〉（英文）：用一張水果價目表，一步一步畫出全表掃描、索引、覆蓋索引各怎麼找，和第 2、4 節的 `EXPLAIN QUERY PLAN` 輸出對照著看。
- Markus Winand，《Use The Index, Luke》（英文，免費線上版）：寫給程式設計師的索引入門，第 2 章〈Anatomy of an Index〉講 B-tree，之後的章節講怎麼寫出用得上索引的 SQL。

## 自我檢查清單

- [ ] 能說出 JSON 檔遇到大量資料、同時寫入、當機時各會出什麼問題。
- [ ] 能用 `EXPLAIN QUERY PLAN` 看出一句查詢是 SCAN 還是 SEARCH。
- [ ] 能說出索引的兩個代價，以及什麼樣的欄適合建索引。
- [ ] 能說出 B-tree 為什麼比二元搜尋樹矮，並算出一百萬筆在每個節點 100 條路時要 3 層。
- [ ] 能說出 `BEGIN`、`COMMIT`、`ROLLBACK` 各做什麼，以及 `db.transaction` 替你做了哪些事。
- [ ] 能用轉帳的例子說出 ACID 四個字母。
- [ ] `bun test cs/19` 全部通過。

## 下一課

[Day 13 — API 是什麼與 HTTP 基礎](../../day-13-what-is-an-api/README.md)：這一課看的是資料怎麼存得又快又可靠；Day 13 開始讓其他程式透過網路來讀寫這些資料。副線的下一課 CS 20 網路建議在 Day 13 之後讀，它會說明網路上的一問一答在底下是怎麼傳送的。
