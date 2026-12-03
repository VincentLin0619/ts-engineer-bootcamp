# CS 10 — 雜湊表

> 電腦科學副線｜建議在 Day 05 之後｜約 50 分鐘

Day 05 的 `findTodoById` 用 `find` 一筆一筆比對 `id`，待辦事項有一萬筆，最壞就要比一萬次。CS 09 說過，陣列用索引讀一格只要一步。有沒有辦法「用名字找東西」也只要一步？有，這就是雜湊表。JavaScript 的 `Map` 和 `Set` 都是用它做的。它是面試最常出現的資料結構，LeetCode 上很多題的快解法都靠它。

## 學習目標

完成這一課後，你能夠：

- 說出雜湊函式在做什麼，並用 `%` 和 `charCodeAt` 寫出一個簡單的雜湊函式。
- 說出什麼是碰撞，以及「每一格放一個小陣列」怎麼解決它。
- 說出雜湊表為什麼平均是 O(1)，最壞情況又是多少。
- 用 `Map` 和 `Set` 計數、找重複、依 `id` 建索引。

## 觀念說明

### 1. 用名字找東西

這一課用同一個比喻講到底：**超商的取貨櫃**。

想像一家超商每天收到幾百個網購包裹。如果包裹在倉庫裡排成一長排，客人來取貨時，店員就要從頭一個一個看收件人的名字，這是 CS 07 的 O(n)。

聰明一點的做法：準備一個 100 格的取貨櫃，格子編號 00 到 99。包裹到店時，看收件人手機號碼的**末兩碼**，放進那一格。手機 0912-345-678 的包裹放第 78 格。客人來取貨，店員問一句末兩碼，直接走到第 78 格，只要在那一格裡的幾個包裹中找就好。

不管店裡有多少包裹，店員都是「算一下、走過去、看幾個」，步驟數幾乎不變。這就是 CS 09 陣列「用索引一步拿到」的本事，只是索引改成從名字算出來。

### 2. 雜湊函式：把名字算成格子編號

用來找東西的那個名字，叫做 **key**（鍵）；找到的東西叫做 **value**（值）。上面的例子裡，手機號碼是 key，包裹是 value。

「把 key 算成格子編號」的規則，叫做**雜湊函式（hash function）**，算出來的編號叫做**雜湊值（hash value）**。用一個雜湊函式加上一排格子來存 key 和 value 的資料結構，就叫做**雜湊表（hash table）**。

「末兩碼」用程式寫，就是除以 100 取餘數。TypeScript 用 `%` 算餘數：

```ts
console.log(17 % 5); // 2
console.log(678 % 100); // 78
```

`17 % 5` 是 17 除以 5 的餘數 2。不管被除的數多大，除以 100 的餘數一定在 0 到 99 之間，剛好是 100 格的編號。

key 是文字的時候怎麼辦？CS 02 說過，每個字在 Unicode 裡都有一個編號。字串的 `charCodeAt(i)` 會回傳第 `i` 個字的編號：

```ts
console.log("c".charCodeAt(0)); // 99
console.log("王".charCodeAt(0)); // 29579
```

把每個字的編號加起來，再除以格數取餘數，就是一個簡單的雜湊函式：

```ts
function hashText(text: string, bucketCount: number): number {
  let sum = 0;
  for (let i = 0; i < text.length; i++) {
    sum = sum + text.charCodeAt(i);
  }
  return sum % bucketCount;
}

console.log(hashText("milk", 10)); // 9
console.log(hashText("eggs", 10)); // 2
console.log(hashText("milk", 10)); // 9
```

`"milk"` 四個字的編號是 109、105、108、107，加起來 429，除以 10 餘 9，所以放第 9 格。

> ▶ 插畫：[milk 交給雜湊函式，算出第 9 格，直接走過去比對 key](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/10-hash-tables/#story-cs10-hash-lookup)

```mermaid
flowchart LR
  K["key<br/>milk"] -->|"交給雜湊函式"| H["編號加起來<br/>109+105+108+107 = 429"]
  H -->|"除以 10 取餘數"| B["429 % 10 = 9"]
  B -->|"直接走到"| S["第 9 格"]
  S -->|"格子裡比對 key"| V["找到 milk 的 value"]
```

一個好用的雜湊函式要做到三件事：

1. **同一個 key 永遠算出同一格。** 上面算兩次 `"milk"` 都是 9。如果這次算 9、下次算 3，放進去的東西就再也找不到了。
2. **算得快。** 雜湊表就是為了快，算格子編號本身不能花很多時間。
3. **分散得平均。** 最好每一格放的東西差不多多。下一節會看到，分散不平均時會出什麼問題。

### 3. 碰撞：兩個 key 算出同一格

`"cat"` 的編號加起來是 99 + 97 + 116 = 312；`"act"` 用的是同樣三個字，加起來也是 312。兩個不同的 key 算出同一個格子，叫做**碰撞（collision）**。

碰撞一定會發生。100 格的取貨櫃收到 101 個包裹，不管怎麼放，至少有一格要放兩個以上。這個道理叫做**鴿籠原理（pigeonhole principle）**：鴿子比籠子多，就一定有籠子不只一隻。

最常見的解法是**每一格放一個小陣列**，碰撞的就排在同一格裡。取貨時先算出格子，再在那一格裡一個一個比對 key。這叫做**鏈結法（separate chaining）**，名字來自早期用 CS 09 的鏈結串列串起同一格的東西；現在也常用小陣列。

> ▶ 插畫：[cat、act、eggs 都排在第 2 格；找 act 時先算出格子，再一個一個比對](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/10-hash-tables/#story-cs10-collision-chaining)

```mermaid
flowchart LR
  T["10 格的櫃子"] -->|"第 2 格"| B2["cat → act → eggs<br/>三個 key 排在一起"]
  T -->|"第 4 格"| B4["dog"]
  T -->|"第 9 格"| B9["milk"]
  B2 -->|"找 act"| C["先算出第 2 格<br/>再比對 cat、act"]
  C -->|"比對到了"| F["找到 act"]
```

另一種解法是格子被佔走了，就往下一格找空位放，叫做**開放定址（open addressing）**。兩種做法各有優缺點，面試時能說出名字和大意就夠了。

### 4. 為什麼平均是 O(1)

只要每一格裡的東西都很少，取一次就是「算格子＋比對幾個」，和總共放了多少無關，所以是 O(1)。

「每一格平均放幾個」有個名字，叫做**負載因子（load factor）**：放了幾個除以幾格。10 格放了 7 個，負載因子就是 0.7。放得越多，每一格越擠，比對的次數就越多。所以雜湊表會盯著這個數字，太擠時就**換一個大一倍的櫃子**，把每個東西重新算格子、重新放一次。例如 Java 的 `HashMap` 預設在負載因子超過 0.75 時擴大。

重新放一次要 O(n)，但它很少發生：櫃子每次大一倍，要再放滿一倍的東西才需要下一次。平均分攤到每一次放入，還是 O(1)。這和 CS 09 講的 `push` 一樣：偶爾搬家，平均起來還是很快。

> ▶ 插畫：[放入新的 key 後看負載因子，太擠就換大一倍的櫃子，每個 key 重新放](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/10-hash-tables/#story-cs10-resize)

```mermaid
flowchart TD
  A["放入一個新的 key"] -->|"先放進去"| B{"負載因子<br/>超過上限了嗎？"}
  B -->|"還沒"| C["完成<br/>O(1)"]
  B -->|"超過了"| D["換一個大一倍的櫃子"]
  D -->|"格數變了，餘數也跟著變"| E["每個 key 重新算格子<br/>O(n)，很少發生"]
  E -->|"放好"| C
```

為什麼每個都要重新算？格數從 10 變成 20 時，`"cat"`（總和 312）原本在第 2 格（`312 % 10`），現在要去第 12 格（`312 % 20`）；`"milk"`（總和 429）剛好還是第 9 格。格數一變，有些 key 的格子就跟著變，不重新放就會找錯格子。

**最壞情況**是所有 key 都擠進同一格。這時取一次要把那一格從頭比到尾，變成 O(n)。這不只是理論：有人會故意送出大量會碰撞的 key，讓伺服器的雜湊表變慢，這種攻擊叫做 HashDoS。所以真正的雜湊函式比 `hashText` 複雜得多，不會讓 `"cat"` 和 `"act"` 這麼容易撞在一起。

### 5. JavaScript 的 `Map` 與 `Set`

你不用自己寫雜湊表。JavaScript 內建兩個：

- **`Map`**：key 對 value 的對照表，像取貨櫃，用 key 存、用 key 取。
- **`Set`**：只記得「有沒有」的集合，像取貨櫃只記錄「這個號碼有包裹」，不管包裹是什麼。同一個值放進去兩次，裡面還是只有一個。

```ts
const stock = new Map<string, number>();
stock.set("牛奶", 3);
stock.set("雞蛋", 12);
stock.set("牛奶", 5); // same key: the old value is replaced
console.log(stock.get("牛奶")); // 5
console.log(stock.get("麵包")); // undefined
console.log(stock.has("雞蛋")); // true
console.log(stock.size); // 2
stock.delete("雞蛋");
console.log(stock.size); // 1
```

- `new Map<string, number>()` 建立一個空的 `Map`。角括號裡依序寫 key 和 value 的型別。`new` 是用來建立新東西的關鍵字，Day 08 會解釋。
- `set(key, value)` 存入；同一個 key 再存一次，會換掉舊的 value。
- `get(key)` 取出；沒有這個 key 時回傳 `undefined`，所以它的型別會多一個 `undefined`，使用之前要用 `if` 排除，和 Day 05 的 `findTodoById` 一樣。
- `has(key)` 問有沒有，`delete(key)` 刪掉，`size` 是現在存了幾筆。

```ts
const seen = new Set<string>();
seen.add("cat");
seen.add("dog");
seen.add("cat"); // already there: nothing changes
console.log(seen.has("cat")); // true
console.log(seen.has("act")); // false
console.log(seen.size); // 2
```

`Set` 用 `add` 放入，其他方法和 `Map` 一樣。

和陣列比一比：

| 要做的事           | 陣列                       | `Map`／`Set`     |
| ------------------ | -------------------------- | ---------------- |
| 用位置（索引）取值 | O(1)                       | 不能用位置取     |
| 用 key 或值找東西  | O(n)，用 `find` 一筆一筆比 | 平均 O(1)        |
| 問「有沒有這個值」 | O(n)，用 `some` 一筆一筆比 | 平均 O(1)，`has` |
| 保持放入的順序     | 會                         | 會，照放入的順序 |

key 是物件或陣列時要小心：`Map` 和 `Set` 比的是**參考**，不是內容（Day 04 的值與參考）。內容一樣的兩個陣列，是兩個不同的 key：

```ts
const pairs = new Set<number[]>();
pairs.add([1, 2]);
console.log(pairs.has([1, 2])); // false: another array with the same content

const pair = [1, 2];
pairs.add(pair);
console.log(pairs.has(pair)); // true: the same array
```

物件 `{ ... }` 也能拿來當對照表，但它的 key 只能是文字，原本是用來描述「一筆資料有哪些欄位」的。要一個會一直增加、刪除的對照表時，用 `Map`。

### 6. 用空間換時間的三個套路

CS 07 說過「用空間換時間」：多記一些東西，少做很多步驟。雜湊表是最常見的例子。面試和 LeetCode 裡，有三個套路一直出現：

1. **計數**：每個東西出現幾次。用 `Map`，key 是東西，value 是次數。
2. **找重複**：走過一次，用 `Set` 記住看過的，每次先問 `has`。這就是 LeetCode 0217。
3. **建索引**：要用 `id` 反覆查資料時，先花 O(n) 建一個 `Map`，之後每次查都是 O(1)。LeetCode 0001 也是這個想法：一邊走一邊把看過的數字記進 `Map`。

建索引的例子：

```ts
type Todo = { id: number; title: string; done: boolean };

const todos: Todo[] = [
  { id: 1, title: "買牛奶", done: false },
  { id: 2, title: "寫作業", done: true },
  { id: 3, title: "繳電話費", done: false },
];

// Build the index once: O(n)
const byId = new Map<number, Todo>();
for (const todo of todos) {
  byId.set(todo.id, todo);
}

// Every lookup after that: O(1) on average
const found = byId.get(2);
if (found !== undefined) {
  console.log(found.title); // 寫作業
}
console.log(byId.get(9)); // undefined
```

建索引要多一份記憶體，也要先花一次 O(n)。只查一兩次時，直接用 `find` 就好；要查很多次時，建索引才划算。

## 這門課裡哪裡出現過

- **Day 05 的 `findTodoById`**：用 `find` 一筆一筆比對，O(n)。第 6 節的 `byId` 是它的 O(1) 版本。
- **Day 02 的物件**：`{ title: "買牛奶" }` 也是「名字對到值」，第 5 節最後一段說明它和 `Map` 的差別。
- **Day 04 的值與參考**：`Map` 和 `Set` 比較物件 key 時看參考。
- **CS 02 的 Unicode 編號**：`charCodeAt` 回傳的就是它。
- **CS 07 的用空間換時間**、**CS 09 的 `push` 偶爾搬家**：第 4、6 節。
- **LeetCode [0217](../../leetcode/0217-contains-duplicate/README.md) 與 [0001](../../leetcode/0001-two-sum/README.md)**：一題用 `Set` 找重複，一題用 `Map` 記住看過的數字。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/10
```

| 練習                                                   | 內容                                    | 類型 |
| ------------------------------------------------------ | --------------------------------------- | ---- |
| [`01-hash-function.ts`](exercises/01-hash-function.ts) | 算雜湊值、把 key 放進格子、數出碰撞幾次 | 必修 |
| [`02-map-and-set.ts`](exercises/02-map-and-set.ts)     | 用 `Map` 計數與建索引，用 `Set` 找重複  | 必修 |
| [`03-my-hash-table.ts`](exercises/03-my-hash-table.ts) | 自己做一個雜湊表：放入、取出、換大櫃子  | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-hash-function.ts`（必修）

寫出第 2 節的雜湊函式，看看 key 怎麼分到格子裡、哪裡會碰撞。

- **`charCodeSum(text)`**：用 `for` 迴圈走過位置 0 到 `text.length - 1`，把每個位置的 `text.charCodeAt(i)` 加起來回傳。空字串回傳 `0`。
- **`hashText(text, bucketCount)`**：回傳 `charCodeSum(text)` 除以 `bucketCount` 的餘數（用 `%`）。結果一定在 `0` 到 `bucketCount - 1` 之間，同一段文字永遠算出同一個數字。
- **`placeKeys(keys, bucketCount)`**：先寫 `const buckets: string[][] = [];`（讓 TypeScript 知道格子裡裝的是文字），用迴圈放進 `bucketCount` 個空陣列，再依序把每個 key 放到 `hashText` 算出的那一格的最後面。同一格裡的 key 保持原本的順序。用索引取出的格子型別會多一個 `undefined`，使用之前先用 `if` 排除。
- **`countCollisions(keys, bucketCount)`**：依序放入每個 key，數出有幾個 key 落進「已經至少有一個 key」的格子。`keys` 裡的每個 key 都不一樣。沒有 key 時回傳 `0`。

### 練習 2：`02-map-and-set.ts`（必修）

用第 6 節的三個套路。`Todo` 型別已經寫好。

- **`countWords(words)`**：回傳一個 `Map`，key 是字，value 是它出現的次數。還沒數過的字，`get` 會回傳 `undefined`，先用 `if` 檢查，再決定存 `1` 還是加一。空陣列回傳空的 `Map`。
- **`firstRepeated(values)`**：回傳第一個「之前出現過」的值；每個值都不一樣時回傳 `undefined`。用 `Set` 記住看過的值，整個陣列只走一次。
- **`indexById(todos)`**：回傳一個 `Map`，key 是每筆 todo 的 `id`，value 是那筆 todo 本身。每個 `id` 都不一樣。
- **`titlesOf(index, ids)`**：依照 `ids` 的順序，到 `index` 裡找出每個 `id` 的 todo，回傳它們的 `title` 組成的陣列。找不到的 `id` 跳過。

### 練習 3：`03-my-hash-table.ts`（加練）

用鏈結法自己做一個雜湊表。`hashText` 已經寫好，和練習 1 的一樣。表格有兩個欄位：`buckets` 是一個裝著小陣列的陣列，每個小陣列放 `{ key, value }`；`size` 是總共存了幾筆。為了貼近雜湊表內部的做法，`setEntry` 會直接改動傳進來的表格。

- **`createTable(bucketCount)`**：回傳一個有 `bucketCount` 個空格子、`size` 是 `0` 的表格。先寫 `const buckets: Entry[][] = [];`，讓 TypeScript 知道格子裡裝的是什麼。
- **`setEntry(table, key, value)`**：用 `hashText` 找到格子（格數是 `table.buckets.length`）。那一格裡已經有這個 key，就改它的 `value`；沒有的話，在那一格最後面放一筆新的 `{ key, value }`，並把 `table.size` 加一。用索引取出的格子可能是 `undefined`，先用 `if` 排除。
- **`getEntry(table, key)`**：回傳 key 對應的 value，沒有時回傳 `undefined`。只在 `hashText` 算出的那一格裡找。
- **`grow(table)`**：回傳一個新的表格，格數是原本的兩倍，裝著原本所有的資料，`size` 也一樣。格數變了，`hashText` 算出的格子也會變，所以每一筆都要重新放一次。不可以改動原本的表格，也不可以把原本的資料物件直接放進新表格：要做新的 `{ key, value }`（`setEntry` 會替你做）。

### 延伸挑戰（加練）

1. 練習 1 的 `countCollisions(["listen", "silent", "enlist"], 1000)` 是多少？櫃子再大，為什麼還是會碰撞？
2. 把 `hashText` 改成「每加一個字之前，先把目前的總和乘以 31」，再算一次第 1 題。這是 Java 字串雜湊用的乘數。總和會變得很大，記得每一步都先 `% bucketCount`，避免數字超過 CS 02 講的「大約九千兆以內才精確」。
3. 替練習 3 加一個 `loadFactor(table)`，回傳 `size` 除以格數。再寫一個 `setEntry` 的新版本：放入之後如果負載因子超過 0.75，就呼叫 `grow`，回傳新的表格。

## 面試會怎麼問

**問：雜湊表查詢為什麼平均是 O(1)？最壞情況呢？**

回答重點：雜湊函式直接把 key 算成格子編號，只要每一格的東西很少，查一次就是「算一下、比對幾個」，和資料量無關。最壞情況是所有 key 都碰撞進同一格，查詢變成 O(n)，所以要有分散得好的雜湊函式，太擠時也要擴大重放。

**問：什麼是碰撞？怎麼處理？**

回答重點：兩個不同的 key 算出同一個格子。格子數有限，碰撞一定會發生。常見做法有兩種：鏈結法讓同一格放一串資料；開放定址是被佔走就往後找空位。

**問：什麼時候用 `Set`，什麼時候用 `Map`？**

回答重點：只需要知道「有沒有」，例如找重複，用 `Set`；還需要知道「對應到什麼」，例如次數、位置、整筆資料，用 `Map`。兩者查詢、加入、刪除平均都是 O(1)。

## 到了 Rust

Rust 的標準函式庫有 `HashMap` 和 `HashSet`，就是這一課的 `Map` 和 `Set`。這是 Rust 的寫法，Rust 課會再教：

```rust
use std::collections::HashMap;

let mut stock = HashMap::new();
stock.insert("牛奶", 3);
stock.insert("牛奶", 5);
println!("{:?}", stock.get("牛奶")); // Some(5)
```

`get` 回傳的不是 `5`，而是 `Some(5)`；找不到時是 `None`。這是 Rust 版的「可能是 `undefined`」，而且 Rust 會逼你先處理找不到的情況，才能拿到裡面的值。

兩個和 JavaScript 不一樣的地方：Rust 的 `HashMap` 走訪時**不保證**照放入的順序；它預設的雜湊函式特別設計過，用來擋住第 4 節講的 HashDoS 攻擊，代價是比最快的雜湊函式慢一點。

## 學術背景

雜湊的點子最早出現在 1953 年 1 月，IBM 的 Hans Peter Luhn 在一份公司內部備忘錄裡，提議把資料分到不同的「桶子」裡加快搜尋，同一桶的資料串在一起，就是第 3 節的鏈結法。第一篇公開發表的雜湊說明，是 Arnold Dumey 在 1956 年寫的文章，他也提到用除法取餘數來算位置。「hashing」原本是工程師之間的行話，Robert Morris 1968 年的論文〈Scatter Storage Techniques〉（分散儲存技術）讓它成為正式的學術用語。今天幾乎每一種程式語言都內建雜湊表，資料庫的索引、快取、編譯器記錄變數名稱的表格，底下也常是它。

## 選讀

- Aditya Bhargava，《Grokking Algorithms》第 5 章（英文）：用雜貨店店員查價格的例子講雜湊表、碰撞與負載因子，插圖很多。
- MDN 的 `Map` 頁面（英文）：列出 `Map` 所有的方法，以及它和物件的比較表。

## 自我檢查清單

- [ ] 能用取貨櫃的比喻說出雜湊函式在做什麼，以及好的雜湊函式要做到哪三件事。
- [ ] 能說出什麼是碰撞、為什麼一定會發生，以及鏈結法怎麼處理。
- [ ] 能說出雜湊表為什麼平均是 O(1)、最壞是 O(n)，以及為什麼太擠時要擴大。
- [ ] 能用 `Map` 計數與建索引、用 `Set` 找重複，並記得 `get` 可能回傳 `undefined`。
- [ ] `bun test cs/10` 全部通過。

## 下一課

[Day 06 — 模組、錯誤處理與測試](../../day-06-modules-errors-testing/README.md)：副線的下一課是 CS 11 堆疊與佇列，建議在 Day 06 之後讀，所以先回到主線。Day 06 會教 `throw` 與 `try`／`catch`，CS 11 會說明錯誤為什麼能一層一層往外傳：它靠的正是一個堆疊。
