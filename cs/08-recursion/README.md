# CS 08 — 遞迴

> 電腦科學副線｜建議在 Day 04 之後｜約 50 分鐘

Day 03 學過：函式裡面可以呼叫別的函式，程式用 call stack 記住「做完要回到哪裡」。這一課看一個特別的情況：函式呼叫的是**它自己**。這個寫法叫做遞迴。它是面試常考的題目，也是之後很多主題的基礎：CS 12 的合併排序、CS 13 的語法樹、CS 16 的樹，都要用遞迴來寫。

## 學習目標

完成這一課後，你能夠：

- 用俄羅斯娃娃的比喻說出遞迴是什麼。
- 說出遞迴的兩個必要條件：基底情況，以及每次都往基底靠近的那一步。
- 畫出遞迴執行時，call stack 怎麼一層一層長高、再一層一層縮回來。
- 說出 stack overflow 是什麼、什麼時候會發生。
- 用遞迴處理一層包一層的資料（資料夾樹），並說出什麼時候該用遞迴、什麼時候該用迴圈。

## 觀念說明

### 1. 俄羅斯娃娃：問題裡面藏著小一號的同一個問題

這一課用同一個比喻講到底：**俄羅斯娃娃**。打開一個娃娃，裡面是一個小一號、長得一樣的娃娃；再打開，裡面又是更小的一個。一直打開到最小的那一個，它是實心的，打不開，就停下來。

假設你想知道「這一組娃娃總共有幾個」。你不用一次想清楚整組，只要這樣想：

- 如果這個娃娃打不開（它是最小的），答案是 1。
- 如果打得開，答案是「1（這一個）」加上「裡面那一組有幾個」。

「裡面那一組有幾個」是同一個問題，只是小了一號。用同樣的方法再問一次就好。函式在自己的本體裡呼叫自己，就叫做**遞迴（recursion）**。

先用 Day 02 學過的物件型別描述娃娃：每個娃娃有名字，`inside` 是裡面那個娃娃；最小的娃娃裡面沒有東西，`inside` 是 `null`。

```ts
type Doll = { name: string; inside: Doll | null };

function countDolls(doll: Doll): number {
  if (doll.inside === null) {
    return 1; // the smallest doll: nothing inside
  }
  return 1 + countDolls(doll.inside); // this one, plus the dolls inside
}

const small: Doll = { name: "小", inside: null };
const middle: Doll = { name: "中", inside: small };
const big: Doll = { name: "大", inside: middle };

console.log(countDolls(big)); // 3
console.log(countDolls(small)); // 1
```

注意 `Doll` 型別的 `inside` 也是 `Doll`：型別裡面用到自己，和函式裡面呼叫自己是同一個想法。

這裡用 `null` 表示「裡面沒有娃娃」。Day 02 建議平常只用 `undefined`；但這種一個接一個串下去的資料，教科書和 LeetCode 都習慣用 `null` 表示「沒有下一個」，副線跟著這個習慣，之後讀別人的程式比較順。

### 2. 遞迴的兩個必要條件

每一個遞迴函式都由兩部分組成：

- **基底情況（base case）**：最小的問題，不用再呼叫自己，直接給答案。就是那個打不開的娃娃。
- **遞迴步驟（recursive case）**：把問題變小一號，呼叫自己去解，再用拿回來的答案組出這一層的答案。

而且遞迴步驟每一次都必須**更靠近基底情況**。`countDolls` 每次都往裡面一層，娃娃有限，總有一天會碰到最小的那一個。

這張圖是每一個遞迴函式都會走的流程：

> ▶ 插畫：[`countDolls(中)` 走一遍遞迴的每一步：檢查、變小一號、呼叫自己、等答案、組出答案、交回去](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/08-recursion/#story-cs08-recursion-steps)

```mermaid
flowchart TD
  A["收到一個問題"] -->|"先檢查"| B{"已經是最小的問題嗎？"}
  B -->|"是：基底情況"| C["直接回傳答案"]
  B -->|"不是：遞迴步驟"| D["把問題變小一號"]
  D -->|"呼叫自己"| E["等小一號的問題<br/>回傳答案"]
  E -->|"拿到答案"| F["用它組出這一層的答案"]
  F -->|"交回去"| G["回傳給呼叫我的人"]
```

寫遞迴時，可以照這個樣板想：

```text
function 解決(問題) {
  if (問題已經是最小的) {
    return 直接的答案;              ← 基底情況
  }
  const 小答案 = 解決(小一號的問題); ← 呼叫自己
  return 用小答案組出這一層的答案;   ← 遞迴步驟
}
```

再看一個例子，倒數計時。基底情況是數到 0：

```ts
function countdown(n: number): void {
  if (n === 0) {
    console.log("發射！");
    return;
  }
  console.log(n);
  countdown(n - 1);
}

countdown(3);
```

執行結果：

```text
3
2
1
發射！
```

`n - 1` 就是「往基底靠近」的那一步：3、2、1、0，每次少 1，一定會碰到 0。

### 3. 遞迴與 call stack

Day 03 把 call stack 比喻成一疊盤子：呼叫函式時，疊一個盤子上去；函式 `return` 時，從最上面拿走。遞迴也完全照這個規則走，只是疊上去的每個盤子都是同一個函式。

這張圖說明 `countDolls(大)` 執行時，call stack 怎麼長高又縮回來：

> ▶ 插畫：[`countDolls(大)` 執行時，call stack 一層一層疊高，碰到小娃娃後再一層一層交回答案](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/08-recursion/#story-cs08-call-stack)

```mermaid
flowchart LR
  subgraph t1["步驟 1<br/>打開大娃娃"]
    a1["countDolls(大)"]
  end
  subgraph t2["步驟 2<br/>打開中娃娃"]
    direction TB
    b2["countDolls(中)"] ~~~ b1["countDolls(大)<br/>等待中"]
  end
  subgraph t3["步驟 3<br/>小娃娃打不開"]
    direction TB
    c3["countDolls(小)<br/>回傳 1"] ~~~ c2["countDolls(中)<br/>等待中"] ~~~ c1["countDolls(大)<br/>等待中"]
  end
  subgraph t4["步驟 4<br/>中娃娃拿到 1"]
    direction TB
    d2["countDolls(中)<br/>回傳 1 + 1 = 2"] ~~~ d1["countDolls(大)<br/>等待中"]
  end
  subgraph t5["步驟 5<br/>大娃娃拿到 2"]
    e1["countDolls(大)<br/>回傳 1 + 2 = 3"]
  end
  t1 --> t2 --> t3 --> t4 --> t5
```

要帶走的重點：

- 遞迴分成兩段：先一路往下打開，直到碰到基底情況；再一路往上，把答案一層一層交回去。
- 每一層都有自己的一份 `doll` 參數，互不干擾。這是 Day 03 的作用域：每次呼叫函式，參數都是新的一份。
- 娃娃有幾個，盤子最高就疊幾層。

### 4. 忘了基底情況：stack overflow

如果把倒數計時的基底情況拿掉，會發生什麼事？

```ts
function countdown(n: number): void {
  console.log(n);
  countdown(n - 1);
}

countdown(3);
```

它會印出 3、2、1、0、-1、-2……一直往下數，因為沒有任何一行叫它停。但它不會永遠跑下去。每呼叫一次就多疊一個盤子，而存放 call stack 的那塊記憶體是有限的。在作者的電腦上，Bun 數到 -57947 左右，盤子疊到天花板，程式就被停掉了：

```text
RangeError: Maximum call stack size exceeded.
      at countdown (…/forever.ts:3:3)
      at countdown (…/forever.ts:3:3)
      at countdown (…/forever.ts:3:3)
```

Bun 會先印出出錯的那幾行程式，再印出上面這段。錯誤訊息的意思是「call stack 超過最大的大小了」。下面那一長串 `at countdown`，就是 Day 03 講過的 call stack，全部都是同一個函式。這個狀況叫做**堆疊溢位（stack overflow）**。有名的程式問答網站 Stack Overflow，名字就是從這裡來的。

要帶走的重點：

- 看到 `Maximum call stack size exceeded`，先檢查遞迴有沒有基底情況，以及每一步是不是真的往基底靠近。例如寫成 `countdown(n + 1)`，也會一路疊到滿。
- 就算基底情況寫對了，太深的遞迴一樣會溢位。在作者的電腦上，用遞迴把 1 加到 10000 沒問題，加到 100000 就溢位了；確切的上限看電腦和函式而定。迴圈沒有這個問題，因為它不會疊盤子。

### 5. 一層包一層的資料：資料夾樹

CS 04 說過，資料夾像一棵倒過來的樹：資料夾裡有檔案，也有資料夾，裡面的資料夾又有檔案和資料夾。這張圖是 amy 的家目錄，括號裡是檔案大小，單位是 KB：

> ▶ 插畫：[amy 的家目錄一層一層長出來，最後 `countFolders(amy)` 數出 6 個資料夾](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/08-recursion/#story-cs08-folder-tree)

```mermaid
flowchart TD
  A["amy<br/>沒有檔案"] -->|"裡面有"| D["Desktop<br/>4、12"]
  A -->|"裡面有"| W["Downloads<br/>2400"]
  A -->|"裡面有"| O["Documents<br/>沒有檔案"]
  O -->|"裡面有"| T["taxes<br/>180、95"]
  T -->|"裡面有"| R["receipts<br/>30、30、30"]
```

這種資料用迴圈很難處理，因為你事先不知道它有幾層。寫兩層迴圈只能走兩層，遇到第三層就走不到了。用遞迴就很自然：處理好這一個資料夾，裡面的每個資料夾，交給同一個函式處理。

下面這個函式數出總共有幾個資料夾（包含自己）：

```ts
type Folder = { name: string; files: number[]; folders: Folder[] };

function countFolders(folder: Folder): number {
  let count = 1; // this folder
  for (const child of folder.folders) {
    count += countFolders(child); // every folder inside, at any depth
  }
  return count;
}
```

用上面那棵樹的資料呼叫 `countFolders(amy)`，結果是 `6`。

這裡的基底情況藏在迴圈裡：資料夾裡沒有資料夾時，`for...of` 一圈都不跑，直接回傳 1。一個函式可以同時有迴圈和遞迴：迴圈負責「這一層的每一個」，遞迴負責「往下一層」。

### 6. 為什麼遞迴一定算得對：數學歸納法

排一長列骨牌，你怎麼確定推倒第一張之後，全部都會倒？只要確認兩件事：

1. 第一張會倒。
2. 任何一張倒下，都會推倒下一張。

這兩件事都成立，整列就一定全倒，不管有幾張。這種證明方法叫做**數學歸納法（mathematical induction）**。

遞迴的道理一模一樣，只是方向相反：

1. 基底情況的答案是對的（最小的娃娃，答案是 1）。
2. 只要小一號問題的答案是對的，這一層組出來的答案就是對的（裡面有 2 個，加上這一個就是 3 個）。

所以寫遞迴時，不需要在腦中把每一層都展開。只要確認基底情況對、而且「假設小一號的答案是對的，這一層也對」，整個函式就是對的。這叫做「相信遞迴」，是寫遞迴最重要的心法。

### 7. 遞迴的代價：重複算同一件事

費波那契數列從 0、1 開始，之後每一個數都是前兩個數的和：0、1、1、2、3、5、8、13……它的定義本身就是遞迴：第 n 個數等於第 n−1 個加上第 n−2 個。照著定義寫，一個呼叫會分出兩個呼叫。這張圖畫出算第 4 個數時的所有呼叫：

> ▶ 插畫：[照定義算 `fib(4)`，呼叫一個分成兩個，`fib(2)` 算了兩次、`fib(1)` 算了三次](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/08-recursion/#story-cs08-fib-calls)

```mermaid
flowchart TD
  F4["fib(4)"] -->|"要先算"| F3["fib(3)"]
  F4 -->|"要先算"| F2a["fib(2)"]
  F3 -->|"要先算"| F2b["fib(2)"]
  F3 -->|"要先算"| F1a["fib(1)"]
  F2a -->|"要先算"| F1b["fib(1)"]
  F2a -->|"要先算"| F0a["fib(0)"]
  F2b -->|"要先算"| F1c["fib(1)"]
  F2b -->|"要先算"| F0b["fib(0)"]
```

`fib(2)` 被算了兩次，`fib(1)` 被算了三次。資料再大一點，重複的部分會多得嚇人：

| 算第幾個數 | 總共呼叫幾次 |
| ---------- | ------------ |
| 4          | 9            |
| 10         | 177          |
| 20         | 21,891       |
| 30         | 2,692,537    |
| 40         | 331,160,281  |

`n` 每多 1，呼叫次數大約變成 1.6 倍，這種成長叫做**指數成長（exponential growth）**，比 CS 07 的 O(n²) 還要快得多。算第 40 個數要 3 億多次呼叫；改成用迴圈從頭往上算，每次只記住最後兩個數，只要 40 步左右，是 O(n)。練習 3 會讓你兩種都寫寫看。

另一個常見的修法是把算過的答案記下來，下次直接拿，叫做**記憶化（memoization）**。CS 10 學到雜湊表之後，會更容易寫。

什麼時候用遞迴、什麼時候用迴圈？

| 資料的形狀                                 | 適合的寫法   | 原因                         |
| ------------------------------------------ | ------------ | ---------------------------- |
| 一層包一層：資料夾、娃娃、留言底下還有留言 | 遞迴         | 不知道有幾層，迴圈寫不出來   |
| 一條直線：走過陣列、從 1 數到 n            | 迴圈         | 不用疊盤子，不會溢位，比較快 |
| 照定義寫會重複算同一件事：天真的費波那契   | 迴圈或記憶化 | 避免指數成長                 |

## 這門課裡哪裡出現過

- **Day 03 的 call stack**：`formatPrice` 呼叫 `addTax` 時，盤子疊上去再拿下來。遞迴是同一套規則，只是每個盤子都是同一個函式。
- **Day 03 的作用域**：每次呼叫函式，參數都是新的一份，所以遞迴的每一層各有自己的 `doll`。
- **Day 04 的解構**：`const [first, ...rest] = values;` 把陣列拆成「第一個」和「其餘的」，其餘的就是小一號的問題。練習 1 的 `sumList` 會用到。
- **CS 04 的資料夾樹與路徑**：第 5 節的資料夾樹，就是 CS 04 那一棵。
- **`bun test` 失敗時印出的 `at ...`**：那就是 call stack，遞迴出錯時你會看到同一個函式名稱連續出現很多行。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/08
```

| 練習                                                         | 內容                                       | 類型 |
| ------------------------------------------------------------ | ------------------------------------------ | ---- |
| [`01-recursion-basics.ts`](exercises/01-recursion-basics.ts) | 階乘、次方、重複文字、陣列加總，全部用遞迴 | 必修 |
| [`02-folder-tree.ts`](exercises/02-folder-tree.ts)           | 資料夾樹的總大小、檔案數、最深幾層         | 必修 |
| [`03-fibonacci.ts`](exercises/03-fibonacci.ts)               | 費波那契的遞迴版、呼叫次數、迴圈版         | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-recursion-basics.ts`（必修）

練習遞迴的兩個部分。這個檔案的每個函式都必須呼叫自己，而且不可以用 `for` 或 `while`：測試會檢查這兩件事。每個函式都要有基底情況，以及呼叫自己、處理小一號問題的遞迴步驟。

- **`factorial(n)`**：回傳 `n` 的階乘，也就是 `n × (n − 1) × … × 1`。`n` 是 0 或正整數，`0` 的階乘是 `1`。
- **`power(base, exponent)`**：回傳 `base` 自己乘自己 `exponent` 次的結果。`exponent` 是 0 或正整數，任何數的 0 次方都是 `1`。
- **`repeatText(text, times)`**：回傳把 `text` 接連重複 `times` 次的文字，中間不加任何東西。`times` 是 `0` 時回傳空字串 `""`。
- **`sumList(values)`**：回傳所有值的總和。用解構把陣列拆開：`const [first, ...rest] = values;`，總和就是 `first` 加上 `rest` 的總和。`first` 的型別是 `number | undefined`（陣列可能是空的，Day 04 教過），先用 `if` 檢查它是不是 `undefined`：是的話代表陣列是空的，總和是 `0`。不可以改動傳進來的陣列。

### 練習 2：`02-folder-tree.ts`（必修）

用遞迴走過一棵資料夾樹。`Folder` 型別已經寫好：`files` 是這個資料夾裡直接放著的檔案大小（單位 KB），`folders` 是直接放在裡面的資料夾。這個檔案可以用 `for...of` 走過 `folders`，再對每個資料夾呼叫同一個函式。

- **`totalSize(folder)`**：回傳這個資料夾以及裡面每一層資料夾的所有檔案大小總和。
- **`countFiles(folder)`**：回傳這個資料夾以及裡面每一層資料夾的檔案總數。
- **`deepestLevel(folder)`**：回傳這棵樹最深有幾層。裡面沒有資料夾的資料夾算 1 層；否則是「最深的那個子資料夾的層數」再加 1。

### 練習 3：`03-fibonacci.ts`（加練）

親眼看到遞迴重複計算的代價。費波那契數列的第 0 個是 `0`、第 1 個是 `1`，之後每一個都是前兩個的和。`n` 是 0 或正整數。

- **`fibonacci(n)`**：照定義用遞迴寫：第 0 個和第 1 個是基底情況，其他的回傳 `fibonacci(n - 1) + fibonacci(n - 2)`。不可以用迴圈，測試會檢查。
- **`countCalls(n)`**：回傳遞迴版 `fibonacci(n)` 總共會被呼叫幾次，第一次呼叫也要算。一樣用遞迴寫：`n` 是 `0` 或 `1` 時是 `1`（只有這一次呼叫）；其他的是 `1`（這一次）加上 `countCalls(n - 1)` 再加上 `countCalls(n - 2)`。
- **`fibonacciFast(n)`**：用迴圈寫，O(n)。從第 0 個往上算到第 `n` 個，過程中只記住最後兩個數。這個函式不用遞迴。

### 延伸挑戰（加練）

1. 替練習 2 加一個 `findFolder(folder, name)`：在整棵樹裡找名字是 `name` 的資料夾，找到就回傳它，找不到回傳 `undefined`。
2. 把練習 1 的 `sumList` 改成用迴圈寫，再想想：兩個版本的時間複雜度一樣嗎？遞迴版每一層都用 `...rest` 做出一個新陣列，這會讓它變慢多少？
3. 寫一個 `countDown(n)`，回傳 `[n, n - 1, …, 1]` 的陣列，用遞迴和展開 `...` 完成。

## 面試會怎麼問

**問：什麼是遞迴？寫遞迴要注意什麼？**

回答重點：遞迴是函式呼叫自己，每次處理小一號的同一個問題。一定要有基底情況讓它停下來，而且每一步都要往基底靠近；否則 call stack 會一直長高，最後 stack overflow。

**問：遞迴和迴圈有什麼差別？各適合什麼情況？**

回答重點：能用迴圈寫的，通常也能用遞迴寫，反過來也是。遞迴適合一層包一層、不知道有幾層的資料，例如樹和資料夾，寫起來清楚；但每一層都佔 call stack 的空間，太深會溢位，通常也比迴圈慢一點。單純的重複用迴圈比較好。

**問：用遞迴算費波那契數列，為什麼很慢？怎麼改？**

回答重點：天真的寫法會重複計算同一個數，呼叫次數指數成長。改法有兩種：把算過的結果記下來（記憶化），或是用迴圈從小算到大、只記住最後兩個數，兩種都變成 O(n)。

## 到了 Rust

Rust 的遞迴函式寫法和 TypeScript 幾乎一樣，也一樣會 stack overflow。差別在 Rust 不丟出可以接住的錯誤，而是直接印出 `thread 'main' has overflowed its stack` 並結束程式。

比較特別的是「型別裡面用到自己」。在 TypeScript 裡，`inside: Doll | null` 可以直接寫；在 Rust 裡照樣寫，編譯器會拒絕，說這個型別「有無限大」（infinite size）。原因是 Rust 要在編譯時就知道每個值佔多少位元組：娃娃裡裝著一整個娃娃，裡面又裝著一整個娃娃……算不完。解法是把裡面的娃娃放到記憶體的另一個地方，外面的娃娃只記住它的位址，大小就固定了。這是 Rust 的 `Box`，CS 17 講記憶體時會解釋那「另一個地方」是什麼。這是 Rust 的寫法，Rust 課會再教：

```rust
struct Doll {
    name: String,
    inside: Option<Box<Doll>>, // Box: the inner doll lives elsewhere
}
```

## 學術背景

遞迴最早是數學的工具。1889 年，義大利數學家 Giuseppe Peano 用遞迴的方式定義自然數：先定下第一個自然數，再規定每個自然數的「下一個」也是自然數。1930 年代，Kurt Gödel、Stephen Kleene 等人研究「哪些函數可以用遞迴定義」，這套遞迴函數理論後來被證明和 CS 00 的圖靈機能算的東西完全一樣，成為「什麼東西算得出來」的兩種等價說法。把遞迴帶進程式語言的關鍵人物是 John McCarthy：他在 1960 年發表論文〈Recursive Functions of Symbolic Expressions and Their Computation by Machine〉，提出 LISP 語言，讓函式呼叫自己成為寫程式的基本方法。數學歸納法則更早，法國數學家 Blaise Pascal 在 1654 年寫成的《論算術三角形》裡，已經清楚地用它來證明。

## 選讀

- Aditya Bhargava，《Grokking Algorithms》第 3 章〈Recursion〉（英文）：用找鑰匙的盒子和插圖講基底情況與 call stack，和這一課的娃娃比喻很像。
- Harold Abelson、Gerald Jay Sussman，《Structure and Interpretation of Computer Programs》1.2 節（英文，網路上免費公開）：經典教科書，用費波那契的呼叫樹比較遞迴和迴圈的代價。內容比較深，讀完 CS 15 再看會更好懂。

## 自我檢查清單

- [ ] 能用俄羅斯娃娃的比喻說出遞迴是什麼。
- [ ] 能說出基底情況和遞迴步驟各是什麼，以及為什麼每一步都要往基底靠近。
- [ ] 能畫出 `countDolls(大)` 執行時 call stack 的五個步驟。
- [ ] 能說出 stack overflow 是什麼，以及看到 `Maximum call stack size exceeded` 時先檢查什麼。
- [ ] 能說出資料夾樹為什麼適合用遞迴、天真的費波那契為什麼慢。
- [ ] `bun test cs/08` 全部通過。

## 下一課

[CS 09 — 陣列與鏈結串列](../09-arrays-and-linked-lists/README.md)：這一課的 `Doll` 型別，每個娃娃都記著「裡面那一個」。把它換成「下一個」，就是下一課的鏈結串列。下一課會比較它和陣列在記憶體裡的存法，以及各自的代價。
