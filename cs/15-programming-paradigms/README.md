# CS 15 — 程式設計典範

> 電腦科學副線｜建議在 Day 10 之後｜約 50 分鐘

到 Day 10 為止，你已經用三種很不一樣的方式寫過程式：Day 03 用迴圈一步一步累加；Day 04 改用 `filter`、`map`、`reduce`，而且不改動原本的陣列；Day 08 到 Day 10 把資料和方法包進類別。這三種方式各有名字，是程式設計的三大**典範**：命令式、物件導向、函數式。這一課替它們命名，說明各自怎麼想、適合什麼時候用，再認識函數式最重要的兩個工具：高階函式和 closure。面試很愛問「什麼是純函式」「什麼是 closure」；Rust 也大量使用 closure 和串接的寫法，這一課先替 Rust 課打底。

## 學習目標

完成這一課後，你能夠：

- 用手搖飲店的比喻，說出命令式、物件導向、函數式三種典範各自怎麼想。
- 把同一件事用迴圈和 `filter`／`map`／`reduce` 各寫一次，說出兩者的差別。
- 判斷一個函式是不是純函式，指出它有哪些副作用。
- 寫出函式的型別，以及接收函式或回傳函式的高階函式。
- 說出 closure 是什麼，並分別用 closure 和 `#` 私有成員把資料藏起來。

## 觀念說明

### 1. 典範：解題的思考方式

想像一家手搖飲店，同樣要做出一杯珍珠奶茶，有三種經營方式：

- **照 SOP 一步一步做**：牆上貼著流程「加冰塊、倒茶、加奶、加珍珠、封膜」，每一步都改變杯子裡的東西，店員照順序做就好。
- **每個角色管好自己的東西**：收銀員管訂單、吧檯手管茶桶、外送員管配送。要別人做事就傳話給他，不直接去動別人的東西。
- **每個工作站是一台機器**：封膜機放進一杯沒封的飲料，就產出一杯封好的。機器只看放進來的材料，不碰其他東西；同樣的材料放進去，出來的一定一樣。

這三種方式對應程式的三種**程式設計典範（programming paradigm）**，也就是拆解問題、組織程式的思考方式：

| 典範     | 核心想法                     | 手搖飲店             | 這門課寫過的                        |
| -------- | ---------------------------- | -------------------- | ----------------------------------- |
| 命令式   | 一步一步改變狀態             | 照 SOP 做            | Day 03 的 `for` 迴圈                |
| 物件導向 | 資料和操作它的方法包在一起   | 每個角色管自己的東西 | Day 08–10 的類別                    |
| 函數式   | 用不改動東西的函式組合出結果 | 一台一台的機器       | Day 04 的 `filter`／`map`／`reduce` |

典範是思考方式，不是語言。TypeScript 三種都能寫，同一個檔案裡也常混著用。下面用同一個問題「算出所有大杯飲料的總價」，三種典範各寫一次。

### 2. 命令式：一步一步改變狀態

把「怎麼做」一步一步告訴電腦：先做這個、再做那個，用變數記住目前做到哪裡。這種寫法叫做**命令式（imperative programming）**。程式裡隨著時間改變的值，例如「累加到現在的總價」，叫做**狀態（state）**。

```ts
type Drink = { name: string; size: "M" | "L"; price: number };

const orders: Drink[] = [
  { name: "紅茶", size: "M", price: 30 },
  { name: "珍珠奶茶", size: "L", price: 55 },
  { name: "綠茶", size: "L", price: 35 },
];

let total = 0;
for (const drink of orders) {
  if (drink.size === "L") {
    total = total + drink.price;
  }
}
console.log(total); // 90
```

這張圖是 `total` 這個狀態在迴圈裡怎麼一步一步改變：

> ▶ 插畫：[`total` 跟著迴圈一步一步改變：0、0、55、90](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/15-programming-paradigms/#story-cs15-imperative-total)

```mermaid
flowchart LR
  A["total = 0"] -->|"紅茶：中杯，不加"| B["total = 0"]
  B -->|"珍珠奶茶：大杯，加 55"| C["total = 55"]
  C -->|"綠茶：大杯，加 35"| D["total = 90"]
```

重點：

- 要知道 `total` 現在是多少，得從頭跟著每一步走一遍。
- 這是最貼近電腦本身的寫法。CS 04 說過，CPU 拿程式計數器當書籤，一次執行一個指令，每個指令改變暫存器或記憶體裡的值。命令式就是把「一步一步改變狀態」直接寫出來。

和命令式相對的想法叫做**宣告式（declarative programming）**：只說「要什麼」，不說「怎麼做」。Day 12 會教的 SQL 就是宣告式，先看個感覺：

```sql
SELECT SUM(price) FROM orders WHERE size = 'L';
```

這一行只說「我要大杯飲料價錢的總和」，沒說要一筆一筆看、用哪個變數累加，那些交給資料庫決定。用 `bun:sqlite` 實際執行，得到的也是 90。

### 3. 物件導向：資料和方法包在一起

把程式拆成一個一個物件，每個物件把自己的資料，和操作那些資料的方法包在一起；物件之間互相呼叫方法，就像店裡的角色互相傳話。這種寫法叫做**物件導向（object-oriented programming，OOP）**。Day 08 到 Day 10 寫的就是物件導向，它的四個重點你都學過：

| 重點 | 意思                                   | 在哪裡學過                                    |
| ---- | -------------------------------------- | --------------------------------------------- |
| 封裝 | 資料鎖在物件裡，只留下會檢查規則的方法 | Day 08 的 `#` 私有成員與 getter               |
| 多型 | 同一個呼叫，由物件自己決定怎麼做       | Day 09 的 `PaymentMethod` 與 `method.pay()`   |
| 繼承 | 子類別拿到父類別的屬性與方法           | Day 10 的 `extends` 與自訂錯誤類別            |
| 組合 | 把別的物件放在自己的私有欄位裡使用     | Day 10 的 `TodoService` 持有 `TodoRepository` |

同一個大杯總價，用物件導向寫（`Drink` 沿用第 2 節的型別）：

```ts
class Order {
  #drinks: Drink[] = [];

  add(drink: Drink): void {
    this.#drinks.push(drink);
  }

  get largeTotal(): number {
    let total = 0;
    for (const drink of this.#drinks) {
      if (drink.size === "L") {
        total = total + drink.price;
      }
    }
    return total;
  }
}

const order = new Order();
order.add({ name: "紅茶", size: "M", price: 30 });
order.add({ name: "珍珠奶茶", size: "L", price: 55 });
order.add({ name: "綠茶", size: "L", price: 35 });
console.log(order.largeTotal); // 90
```

注意 `largeTotal` 裡面還是一個迴圈。物件導向決定的是「資料歸誰管、誰可以改它」，不是「怎麼算」。所以典範可以疊在一起：外面用物件組織，方法裡面用命令式或函數式計算。

物件導向最適合**有狀態、會隨時間改變**的東西：一張訂單會一直加飲料，一張悠遊卡的餘額會一直變。狀態鎖在物件裡，只有它自己的方法能改，出錯時就知道該去哪裡找。

### 4. 函數式：放進材料，產出成品

把程式看成一台一台的機器組起來：每個函式只看傳進來的參數、算出回傳值，除此之外什麼都不碰。這種寫法叫做**函數式（functional programming）**。

它的基本零件是**純函式（pure function）**，要符合兩個條件：同樣的輸入，永遠得到同樣的輸出；而且沒有副作用。**副作用（side effect）** 是函式在「回傳一個值」之外，對外面造成的任何影響：改了外面的變數、改了傳進來的物件或陣列、印出文字、讀寫檔案、存進資料庫。

| 函式                                                  | 純函式嗎 | 為什麼                                      |
| ----------------------------------------------------- | -------- | ------------------------------------------- |
| `addTax(price)` 回傳 `Math.round(price * 1.05)`       | 是       | 只看 `price`，`addTax(100)` 永遠是 105      |
| `serve()` 把外面的變數 `served` 加一，再回傳它        | 不是     | 改了外面的變數，連續呼叫兩次分別得到 1 和 2 |
| Day 04 的 `markDone(todo)`，裡面寫 `todo.done = true` | 不是     | 改了傳進來的物件                            |
| 回傳 `Math.random()`（每次給一個隨機小數）的函式      | 不是     | 同樣的輸入，每次結果都不一樣                |
| 裡面有 `console.log` 的函式                           | 不是     | 印出文字是對外面的影響                      |

純函式好測試（給輸入、比輸出，不用準備其他東西），也好理解（只要看參數）。Day 04 的不可變更新就是在寫純函式：`toggleDone` 回傳一個新物件，不改原本那一個。

同一個大杯總價，用函數式寫（`orders` 沿用第 2 節的陣列），不用任何 `let`：

```ts
const largeTotal = orders
  .filter((drink) => drink.size === "L")
  .map((drink) => drink.price)
  .reduce((sum, price) => sum + price, 0);
console.log(largeTotal); // 90
```

這張圖是資料流過每一台「機器」的樣子：

> ▶ 插畫：[`orders` 流過 `filter`、`map`、`reduce` 三台機器，變成 90](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/15-programming-paradigms/#story-cs15-filter-map-reduce)

```mermaid
flowchart LR
  A["orders<br/>紅茶 M 30<br/>珍珠奶茶 L 55<br/>綠茶 L 35"] -->|"filter：留下大杯"| B["珍珠奶茶 L 55<br/>綠茶 L 35"]
  B -->|"map：每杯換成價錢"| C["55、35"]
  C -->|"reduce：從 0 開始加"| D["90"]
```

重點：

- 每一步都產生新的陣列，`orders` 從頭到尾沒有變。
- 讀起來接近「要什麼」：留下大杯、取出價錢、加起來。所以函數式常被歸在宣告式這一邊。

能這樣串，是因為在 TypeScript 裡**函式也是值**：可以放進變數、當參數傳給別的函式，也可以當回傳值。這種語言特性叫做**一級函式（first-class function）**。接收函式、或回傳函式的函式，叫做**高階函式（higher-order function）**。`filter`、`map`、`reduce` 都接收一個函式（Day 04 叫它回呼函式），所以都是高階函式。

函式既然是值，也就有型別。函式的型別這樣寫：

```text
type PriceRule = (price: number) => number;
                 │               │
                 │               └─ 回傳型別：交回一個 number
                 └─ 參數：收一個 number，名字 price 只是說明用
```

不收參數、回傳 `number` 的函式寫成 `() => number`；收一個 `number`、不回傳東西的寫成 `(amount: number) => void`。下面的 `makeDiscount` 是一個**回傳函式**的高階函式，每呼叫一次就做出一台新的打折機：

```ts
type PriceRule = (price: number) => number;

const addPearls: PriceRule = (price) => price + 10;

function makeDiscount(percent: number): PriceRule {
  return (price) => Math.round((price * (100 - percent)) / 100);
}

const memberDiscount = makeDiscount(10);

console.log(addPearls(50)); // 60
console.log(memberDiscount(60)); // 54
console.log(memberDiscount(addPearls(50))); // 54
```

變數標註了 `PriceRule` 之後，箭頭函式的參數 `price` 就不用再寫型別。最後一行把兩台機器接起來：50 元先加珍珠變 60，再打九折變 54。

### 5. closure：函式記得它出生時周圍的變數

Day 03 的作用域說過：大括號裡面看得到外面的變數。如果裡面的函式被回傳出去，帶到外面使用，會發生什麼事？

```ts
function makeCounter(): () => number {
  let count = 0;
  return () => {
    count = count + 1;
    return count;
  };
}

const counterA = makeCounter();
const counterB = makeCounter();
console.log(counterA(), counterA(), counterA()); // 1 2 3
console.log(counterB()); // 1
```

`makeCounter` 已經 `return` 了，照理說它的 `count` 應該跟著消失。但回傳的箭頭函式還用得到 `count`，所以 `count` 被留了下來，跟著那個函式走。函式加上它記住的周圍變數，叫做 **closure（閉包）**。

> ▶ 插畫：[`makeCounter` 結束後，`count` 跟著箭頭函式留下來](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/15-programming-paradigms/#story-cs15-closure-counter)

```mermaid
flowchart TD
  A["呼叫 makeCounter()"] -->|"執行本體"| B["建立 count = 0"]
  B -->|"做出用到 count 的箭頭函式"| C["回傳箭頭函式<br/>存進 counterA"]
  C -->|"makeCounter 結束<br/>count 跟著箭頭函式留下來"| D["呼叫 counterA()"]
  D -->|"count 從 0 變成 1"| E["回傳 1"]
  E -->|"再呼叫一次"| F["count 變成 2<br/>回傳 2"]
```

重點：

- 每呼叫一次 `makeCounter`，就建立一個新的 `count`。所以 `counterB` 從 1 開始數，和 `counterA` 互不影響。
- 除了那個箭頭函式，沒有任何程式碰得到 `count`。
- 第 4 節的 `makeDiscount` 也是 closure：回傳的函式記得 `percent`。

「別人碰不到」聽起來很像 Day 08 的 `#` 私有成員。下面是同一張手搖飲店集點卡的兩種寫法：

```ts
// Class version: the data hides in a # private field.
class StampCard {
  #stamps = 0;

  addStamp(): void {
    this.#stamps = this.#stamps + 1;
  }

  get stamps(): number {
    return this.#stamps;
  }
}

// Closure version: the data hides in a variable only these functions see.
function createStampCard(): { addStamp: () => void; stamps: () => number } {
  let points = 0;
  return {
    addStamp: () => {
      points = points + 1;
    },
    stamps: () => points,
  };
}

const classCard = new StampCard();
const closureCard = createStampCard();
classCard.addStamp();
closureCard.addStamp();
console.log(classCard.stamps, closureCard.stamps()); // 1 1
console.log(Object.keys(closureCard)); // [ "addStamp", "stamps" ]
```

`Object.keys(物件)` 會列出物件上所有屬性的名字。closure 版的物件上只有兩個函式，存點數的 `points` 不在物件上，外面拿不到。

| 比較         | `#` 私有成員                    | closure                   |
| ------------ | ------------------------------- | ------------------------- |
| 資料放在哪裡 | 實例的 `#stamps`                | 函式裡的 `let points`     |
| 外面怎麼讀   | getter：`card.stamps`，不加括號 | 呼叫函式：`card.stamps()` |

### 6. 混著用：什麼時候用哪一種

三種典範沒有誰比較高級，看情況挑：

| 情況                               | 適合     | 例子                                                  |
| ---------------------------------- | -------- | ----------------------------------------------------- |
| 有狀態、會隨時間改變、要守規則     | 物件導向 | Day 10 的 `Todo`、`TodoService`；悠遊卡               |
| 把一份資料轉成另一份               | 函數式   | 篩選未完成的待辦事項、算總和、`toSorted` 排序         |
| 步驟很短，或要一邊走一邊記好幾個值 | 命令式   | CS 12 的二分搜尋，用 `left`、`right` 一步一步縮小範圍 |

程式不可能完全沒有副作用：不印出結果、不存資料，程式就沒有用了。好的做法是**把副作用集中在最外層**，裡面盡量是純函式。Day 10 的分層已經這樣做：規定 `TodoService` 裡不可以出現 `console.log` 或 `prompt`，讀輸入、印輸出都放在最外層的 CLI；而 `cli.ts` 裡把一筆待辦事項變成一行文字的 `formatTodo`，本身是純函式。

> ▶ 插畫：[`done 1` 進到 CLI：副作用留在 CLI，`formatTodo` 是純函式](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/15-programming-paradigms/#story-cs15-functional-core)

```mermaid
flowchart LR
  U["使用者"] -->|"打字：done 1"| C["CLI（cli.ts）<br/>prompt、console.log<br/>副作用集中在這裡"]
  C -->|"① complete(1)"| S["TodoService<br/>不碰輸入輸出"]
  S -->|"findById、save"| R["Repository<br/>讀寫資料"]
  C -->|"② 交給它一筆 todo"| F["formatTodo<br/>純函式"]
  F -->|"回傳一行文字"| C
  C -->|"③ 印出那一行"| U
```

重點：

- 純函式的部分最好測：`formatTodo` 給一筆 todo、比對回傳的文字就好。
- 有副作用的部分越少、越集中，出問題時越容易找。
- 這種做法有個名字：**functional core, imperative shell**（函數式的核心、命令式的外殼），2012 年由 Gary Bernhardt 在演講〈Boundaries〉推廣開來。

## 這門課裡哪裡出現過

- **Day 03 的 `for` 迴圈**：命令式，一步一步改變 `total` 這個狀態。
- **Day 03 的箭頭函式與作用域**：裡面看得到外面，是 closure 的基礎。
- **Day 04 的 `filter`／`map`／`reduce` 與回呼函式**：高階函式。`examples/02-value-vs-reference.ts` 的 `markDone` 改了傳進來的物件，是有副作用的函式；練習 3 的 `toggleDone` 回傳新物件，是純函式。
- **Day 08 的 `#` 私有成員**：第 5 節拿它和 closure 比較。練習 2 的 `BankAccount` 用過「金額必須大於 0」和「餘額不足」這兩個錯誤訊息，這一課的練習 3 沿用。
- **Day 09 的多型**：`examples/01-interface-implements.ts` 的 `EasyCardPayment` 也有 `#balance` 和 `topUp()`。
- **Day 10 的組合與分層**：`TodoService` 不碰 `console.log`，副作用留在 `cli.ts`。
- **CS 04 的程式計數器**：CPU 一次執行一個指令，就是命令式。
- **CS 08 的記憶化與 CS 10 的 `Map`**：練習 3 的 `memoize` 把兩者合在一起。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/15
```

| 練習                                                                     | 內容                                                     | 類型 |
| ------------------------------------------------------------------------ | -------------------------------------------------------- | ---- |
| [`01-three-styles.ts`](exercises/01-three-styles.ts)                     | 同一個總和用迴圈和陣列方法各寫一次；用純函式完成待辦事項 | 必修 |
| [`02-higher-order-functions.ts`](exercises/02-higher-order-functions.ts) | 接收函式、回傳函式、把函式串起來                         | 必修 |
| [`03-closures-and-objects.ts`](exercises/03-closures-and-objects.ts)     | 悠遊卡用類別和 closure 各寫一次；`memoize`               | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-three-styles.ts`（必修）

用兩種典範算同一個答案：陣列裡所有偶數的平方加起來。偶數是 `value % 2 === 0` 的數（`%` 是除以 2 的餘數）；負數也一樣，-2 是偶數，(-2) × (-2) 是 4；0 也是偶數。不可以改動傳進來的陣列。

- **`sumOfEvenSquaresLoop(values)`**：命令式。用一個 `let` 變數記住累加的總和，用迴圈（`for`、`for...of` 或 `while` 都可以）一個一個加。不可以用 `map`、`filter`、`reduce`，測試會檢查。如果用索引取值，取出的值型別會多一個 `undefined`：先存進變數，再用 `if (value !== undefined)` 檢查。空陣列或沒有偶數時回傳 `0`。
- **`sumOfEvenSquaresChain(values)`**：函數式。寫成一串：`filter` 留下偶數、`map` 把每個換成它的平方、`reduce` 從 `0` 開始加總。三個都要用，而且不可以用 `for` 或 `while` 迴圈，測試會檢查。空陣列或沒有偶數時回傳 `0`。
- **`completeTodo(todos, id)`**：純函式。回傳一個新陣列：這個 `id` 的那一筆換成 `done` 為 `true` 的新物件，其他每一筆照原樣。沒有任何一筆是這個 `id` 時，回傳內容相同的新陣列。不可以改動 `todos` 和裡面的任何物件（不 push，不寫 `todo.done = true`），所以同樣的輸入呼叫兩次，結果一樣。用 Day 04 的 `map`，加上展開複製一個物件。

### 練習 2：`02-higher-order-functions.ts`（必修）

練習第 4 節的高階函式。檔案開頭的 `NumberFunction` 就是 `(value: number) => number` 這個型別的名字：收一個數字、回傳一個數字的函式。

- **`applyTwice(fn, value)`**：對 `value` 呼叫 `fn`，再對得到的結果呼叫一次 `fn`，回傳第二次的結果。
- **`compose(f, g)`**：回傳一個新的函式，它先做 `g`，再把 `g` 的結果交給 `f`，也就是 `compose(f, g)(x)` 等於 `f(g(x))`。`compose` 本身不可以呼叫 `f` 或 `g`，只有它回傳的函式在每次被呼叫時才呼叫，測試會檢查。
- **`makeMultiplier(factor)`**：回傳一個新的函式，把收到的值乘以 `factor`。每個回傳的函式各自記得自己的 `factor`。
- **`pipeline(value, steps)`**：依照 `steps` 陣列的順序，把值一個函式接一個函式傳下去：第一個函式收到 `value`，之後每個函式收到前一個的結果，回傳最後的結果。`steps` 是空陣列時，原封不動回傳 `value`。

### 練習 3：`03-closures-and-objects.ts`（加練）

前半部把同一張悠遊卡寫兩次：一次用類別加 `#` 私有成員，一次用 closure。兩種寫法要通過同一組測試，規則都一樣：

- `topUp(amount)` 把 `amount` 加進餘額；`pay(amount)` 從餘額扣掉 `amount`。
- `amount` 是 `0` 或負數時，`topUp` 和 `pay` 都丟出 `new Error("金額必須大於 0")`。
- `amount` 比餘額多時，`pay` 丟出 `new Error("餘額不足")`。剛好付清整個餘額是可以的。
- 先檢查規則，全部通過才改餘額，所以丟出錯誤之後，餘額和呼叫前一樣。
- 每張卡的餘額各自獨立：用一張卡不會改到另一張。

兩種寫法：

- **`class EasyCard`**：建構子收 `initialBalance` 當作一開始的餘額，存在名為 `#balance` 的私有欄位裡，測試會檢查。`balance` 是 getter，讀的時候不加括號；`topUp`、`pay` 是方法。
- **`createEasyCard(initialBalance)`**：closure 版。在函式裡用一個 `let` 變數存錢，這個變數不要叫 `balance`，因為讀它的那個函式叫 `balance`，例如改叫 `money`。照第 5 節 `createStampCard` 的寫法，把物件完整寫出來：`{ topUp: (amount) => { … }, pay: (amount) => { … }, balance: () => money }`，三個函式共用那一個變數；物件的型別是檔案裡的 `EasyCardFunctions`。物件裡沒有其他東西（測試會用 `Object.keys` 檢查只有這三個屬性），所以要知道餘額只能呼叫 `balance()`。

後半部是 CS 08 的記憶化：

- **`memoize(fn)`**：回傳有兩個函式的物件 `{ run, calls }`，型別是檔案裡的 `Memoized`：`run` 是 `(value: number) => number`，`calls` 是 `() => number`。`run(value)` 回傳 `fn(value)`，並把每個答案記在一個 `Map<number, number>` 裡（CS 10 的寫法：`new Map<number, number>()`）；這個 `value` 之前算過時，直接回傳記住的答案，不再呼叫 `fn`。`calls()` 回傳到目前為止 `fn` 真的被呼叫了幾次，剛 `memoize` 完、還沒 `run` 過時是 `0`。答案是 `0` 也算記住了：用 `get` 讀出來，再用 `if (cached !== undefined)` 判斷。每次呼叫 `memoize` 都有自己的 `Map` 和自己的次數。

### 延伸挑戰（加練）

1. 把練習 1 的 `completeTodo` 故意改成「不純」的版本：直接寫 `todo.done = true`，再回傳原本的陣列。先猜哪幾個測試會失敗，再跑跑看，說出原因。
2. 用練習 2 的 `compose` 和 `makeMultiplier`，做出「先乘 3、再加 1」的函式；再用 `pipeline` 做一次。哪一種寫法的順序和資料流過的順序一樣？
3. 用練習 3 的 `memoize` 包住 CS 08 天真的遞迴費波那契 `fib`，第一次 `run(40)` 還是很慢，要等 CS 08 表格裡那 3 億多次呼叫跑完；第二次 `run(40)` 才立刻回來。為什麼第一次沒有變快？`fib` 裡面呼叫自己的那兩次，有經過 `run` 嗎？要怎麼改，遞迴裡的呼叫才會用到記住的答案？

## 面試會怎麼問

**問：什麼是純函式？為什麼要盡量寫純函式？**

回答重點：同樣的輸入永遠得到同樣的輸出，而且沒有副作用，不改外面的變數、不改傳進來的物件、不做輸入輸出。好處是容易測試、容易理解，結果也可以放心記住重複使用。有副作用的部分集中在程式的最外層。

**問：什麼是 closure？舉一個例子。**

回答重點：函式記住它被建立時周圍的變數，即使外層函式已經結束，那些變數仍然跟著函式。例如 `makeCounter` 回傳的函式記得 `count`，每呼叫一次加一，外面碰不到 `count`。常用來把資料藏起來，或做出「先設定好參數」的函式。

**問：物件導向和函數式有什麼不同？各適合什麼情況？**

回答重點：物件導向把資料和方法包在一起，狀態鎖在物件裡、由方法改變，適合有狀態、要守規則的東西，例如帳戶、服務。函數式用不改動資料的純函式組合出結果，適合資料轉換。實務上常混著用：外層用物件組織，裡面的計算寫成純函式。

## 到了 Rust

Rust 三種典範都能寫，而且很多地方偏向函數式。這是 Rust 的寫法，Rust 課會再教：

```rust
let double = |x| x * 2;
println!("{}", double(21)); // 42

let values = vec![1, 2, 3, 4];
let total: i32 = values.iter().filter(|x| *x % 2 == 0).map(|x| x * x).sum();
println!("{}", total); // 20
```

- **closure**：`|x| x * 2` 就是 TypeScript 的 `(x) => x * 2`，用兩條直線 `|` 圍住參數。它一樣會記住周圍的變數。
- **iterator 串接**：`.iter().filter().map().sum()` 和練習 1 的 `filter`／`map`／`reduce` 是同一個想法。TypeScript 每一步都做出一個新陣列；Rust 不會，它一個值一個值地流過整串。編譯器最佳化之後，這一串跑起來和手寫的迴圈一樣快，這叫做**零成本抽象（zero-cost abstraction）**：寫得比較好讀，卻不用多付執行的代價。
- **沒有繼承**：Rust 沒有 `extends`。資料用 `struct`、方法寫在 `impl` 裡，共同的行為用 trait 描述（很像 Day 09 的 `interface`），重用程式靠組合。Day 10 說「拿不定主意時選組合」，在 Rust 裡組合是唯一的選項。
- **變數預設不可變**：`let count = 0;` 之後不能再改，`let values = vec![1, 2];` 也不能再 `push`，編譯器會擋下來；要改得寫 `let mut`。Day 04 的 `readonly` 要你自己加，Rust 則是預設就不能改。

## 學術背景

函數式的源頭比電腦還早。1930 年代，美國數學家 Alonzo Church 提出 λ 演算（lambda calculus），整套理論只有「定義函式」和「呼叫函式」；CS 00 提過，他在 1936 年用它得到和圖靈相同的結論。1958 年，John McCarthy 在美國 MIT 開始設計 Lisp，把這套想法帶進程式語言。1964 年，英國的 Peter Landin 在論文〈The Mechanical Evaluation of Expressions〉裡用 closure 這個詞，稱呼「函式加上它記住的環境」。物件導向則來自挪威：Ole-Johan Dahl 和 Kristen Nygaard 在挪威計算中心設計的 Simula 67，有了類別、子類別和繼承，被認為是第一個物件導向語言，兩人因此得到 2001 年的圖靈獎。1970 年代，Alan Kay 在 Xerox PARC 帶領團隊做出 Smalltalk，「物件導向」這個詞也是他取的，他在 2003 年得到圖靈獎。CS 05 提過的 John Backus，在 1977 年圖靈獎的得獎演講〈Can Programming Be Liberated from the von Neumann Style?〉裡，批評主流語言用變數模仿記憶體的格子、一次搬一格資料，主張改用函數式的寫法。

## 選讀

- Marijn Haverbeke，《Eloquent JavaScript》第 3 章〈Functions〉與第 5 章〈Higher-Order Functions〉（英文，免費線上版）：第 3 章的「Closure」和「Functions and side effects」兩節對應這一課的第 4、5 節；第 5 章用很多例子練 `filter`、`map`、`reduce` 和回傳函式的函式。書裡的程式是 JavaScript，沒有型別標註。
- Gary Bernhardt，〈Boundaries〉（英文演講影片，2012 年）：第 6 節「副作用集中在最外層」的出處，用實際的程式說明怎麼把純函式放在核心。

## 自我檢查清單

- [ ] 能用手搖飲店的比喻說出三種典範各自怎麼想，並各舉一個這門課寫過的例子。
- [ ] 能把同一個計算用迴圈和 `filter`／`map`／`reduce` 各寫一次。
- [ ] 能判斷一個函式是不是純函式，並指出它的副作用。
- [ ] 能寫出 `(value: number) => number` 這種函式型別，以及回傳函式的函式。
- [ ] 能說出 closure 是什麼，並比較 closure 和 `#` 私有成員藏資料的方式。
- [ ] 能說出為什麼要把副作用集中在最外層。
- [ ] `bun test cs/15` 全部通過。

## 下一課

[CS 16 — 樹與圖](../16-trees-and-graphs/README.md)：同樣建議在 Day 10 之後讀。下一課走訪樹和圖時，同一件事又會有兩種寫法：用遞迴，或用堆疊、佇列一步一步走，正好是這一課函數式和命令式的對照。
