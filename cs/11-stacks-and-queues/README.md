# CS 11 — 堆疊與佇列

> 電腦科學副線｜建議在 Day 06 之後｜約 45 分鐘

Day 03 用一疊盤子比喻 call stack，Day 06 看到錯誤沿著 call stack 一層一層往外找 `catch`。這一課正式認識那疊盤子：**堆疊**。再認識它的好朋友：**佇列**，也就是排隊。這兩種資料結構能做的事比陣列少，卻到處都在用：編輯器的復原、瀏覽器的上一頁、印表機的列印順序，還有 Day 11 會教的 event loop。面試也很愛考，例如「括號有沒有配對好」和「用兩個堆疊做出一個佇列」。

## 學習目標

完成這一課後，你能夠：

- 說出堆疊「後進先出」與佇列「先進先出」的差別，各舉一個生活例子。
- 用陣列做出堆疊，說出為什麼頂端要放在陣列的最後面。
- 說出 call stack 和錯誤往外傳的過程，就是在操作一個堆疊。
- 做出一個不用 `shift`、每次取出都是 O(1) 的佇列。
- 用堆疊解決括號配對與後序運算式這類問題。

## 觀念說明

### 1. 只准做幾件事，反而好用

陣列什麼都能做：讀任何一格、插在中間、刪掉中間。堆疊和佇列刻意**只准做幾件事**：

- 堆疊：只能從最上面放、從最上面拿。
- 佇列：只能排到最後面、從最前面離開。

為什麼要自我設限？因為規則越少，越不容易用錯，也越容易做得快。看到「這裡用堆疊」，讀程式的人馬上知道資料只會從一頭進出，不用擔心有人偷偷改了中間。

這種「只用能做哪些操作來定義，不管裡面怎麼存」的資料結構，叫做**抽象資料型別（abstract data type，ADT）**。同一個堆疊，裡面可以用陣列存，也可以用 CS 09 的鏈結串列存；用的人只看得到「放」和「拿」。練習 2 和練習 3 會用兩種不同的做法，做出操作完全一樣的佇列。

### 2. 堆疊：一疊盤子

自助餐店的盤子疊成一疊。洗好的盤子放在最上面，客人也從最上面拿。最後放上去的那個，最先被拿走。

這種資料結構叫做**堆疊（stack）**，規則叫做**後進先出（LIFO，last in, first out）**。它有三個操作：

- **push**：放一個到最上面。
- **pop**：拿走最上面那個，並回傳它。
- **peek**：看最上面是誰，但不拿走。

TypeScript 沒有專門的堆疊，用陣列就行：**陣列的最後面當作頂端**。

```ts
const plates: string[] = [];
plates.push("紅盤");
plates.push("藍盤");
plates.push("綠盤");
console.log(plates[plates.length - 1]); // 綠盤: look at the top
console.log(plates.pop()); // 綠盤: the last one in comes out first
console.log(plates.pop()); // 藍盤
console.log(plates); // [ "紅盤" ]
```

`pop` 會拿掉陣列的最後一格並回傳它；陣列是空的時候回傳 `undefined`，所以它的型別會多一個 `undefined`。

為什麼頂端放在最後面，不放在最前面？CS 09 說過：在陣列最後面加或拿，其他格都不用動，是 O(1)；在最前面加或拿，後面每一格都要挪位子，是 O(n)。頂端放在最後面，push、pop、peek 三個操作都是 O(1)。

> ▶ 插畫：[空的堆疊依序 push 紅盤、藍盤、綠盤，再 pop 兩次：最後放進去的最先被拿走](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/11-stacks-and-queues/#story-cs11-stack-push-pop)

```mermaid
flowchart LR
  A["空的堆疊"] -->|"push 紅盤"| B["紅"]
  B -->|"push 藍盤"| C["紅 藍"]
  C -->|"push 綠盤"| D["紅 藍 綠<br/>綠在最上面"]
  D -->|"pop 拿走綠盤"| E["紅 藍"]
  E -->|"pop 拿走藍盤"| F["紅"]
```

生活裡的堆疊：

- **復原（Ctrl+Z）**：每做一個動作就 push 一筆紀錄；按復原就 pop 最近的那筆，把它退回去。練習 1 的 `undoTyping` 就是這個。
- **瀏覽器的上一頁**：每打開一個新網頁就 push；按上一頁就 pop，回到最近看過的那一頁。

### 3. call stack 就是一個堆疊

Day 03 的 call stack 用的正是這一疊盤子：呼叫函式時，把它 push 到最上面；函式 `return` 時，把它 pop 掉，回到下面那個函式繼續做。CS 08 的遞迴一層一層往下呼叫，盤子就一直往上疊，疊太高就是堆疊溢位。

Day 06 的錯誤處理也是同一疊盤子。`throw` 發生時，目前的函式立刻停下來，它的盤子被拿走；錯誤交給下面那個函式。下面那個函式沒有 `try`／`catch`，它的盤子也被拿走，錯誤再往下交，直到遇到有 `catch` 的那一層：

```ts
function brewTea(): void {
  console.log("brewTea：茶葉沒了，丟出錯誤");
  throw new Error("茶葉沒了");
}

function makeDrink(): void {
  brewTea();
  console.log("makeDrink：這一行不會執行");
}

function takeOrder(): void {
  try {
    makeDrink();
  } catch (error) {
    if (error instanceof Error) {
      console.log(`takeOrder：接住了「${error.message}」`);
    }
  }
}

takeOrder();
```

輸出：

```text
brewTea：茶葉沒了，丟出錯誤
takeOrder：接住了「茶葉沒了」
```

`makeDrink` 的第二行沒有印出來，因為錯誤經過它的時候，它的盤子直接被拿走了。

> ▶ 插畫：[`brewTea` 丟出錯誤，錯誤沿著 call stack 往下交，一路 pop 到有 `catch` 的 `takeOrder`](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/11-stacks-and-queues/#story-cs11-throw-unwinds-stack)

```mermaid
flowchart TD
  A["call stack 由下往上<br/>takeOrder、makeDrink、brewTea"] -->|"brewTea 丟出錯誤"| B["pop 掉 brewTea"]
  B -->|"makeDrink 沒有 catch"| C["pop 掉 makeDrink<br/>它後面的程式不會執行"]
  C -->|"takeOrder 有 catch"| D["在 takeOrder 的 catch 裡<br/>處理錯誤"]
  D -->|"繼續往下執行"| E["takeOrder 正常結束"]
```

### 4. 佇列：手搖飲店門口排隊

手搖飲店門口排隊，先來的先點、先拿到飲料，新來的排到最後面。這種資料結構叫做**佇列（queue）**，規則叫做**先進先出（FIFO，first in, first out）**。它的兩個操作有自己的名字：

- **enqueue**：排到最後面。
- **dequeue**：最前面的人離開，並回傳他。

用陣列做佇列，最直覺的寫法是 `push` 排到最後面、`shift` 拿走最前面。`shift` 和 `pop` 很像，只是拿的是第 0 格：

```ts
const line = ["小美", "阿明", "小華"];
const first = line.shift(); // everyone behind moves up one place: O(n)
console.log(first); // 小美
console.log(line); // [ "阿明", "小華" ]
```

問題出在 CS 09 學過的事：拿走第 0 格之後，後面每一個值都要往前挪一格。排隊的人越多，挪得越久，是 O(n)。真實的排隊也是這樣：最前面的人走了，後面每個人都要往前走一步。

換個做法：**人不動，店員動**。每個人站在原地，店員記住「現在輪到第幾個」，叫完一個就往後看一個。用程式寫，就是多記一個數字 `head`，代表隊伍最前面在陣列的哪一格：

> ▶ 插畫：[dequeue 只讀出 `items[head]` 再把 `head` 加一，排隊的人都不用挪](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/11-stacks-and-queues/#story-cs11-queue-head)

```mermaid
flowchart LR
  A["items：小美 阿明 小華<br/>head = 0"] -->|"dequeue 回傳小美"| B["items 不動<br/>head = 1"]
  B -->|"enqueue 阿傑"| C["items：小美 阿明 小華 阿傑<br/>head = 1"]
  C -->|"dequeue 回傳阿明"| D["items 不動<br/>head = 2"]
```

dequeue 只是讀出 `items[head]`，再把 `head` 加一，誰都不用挪，所以是 O(1)。還在排隊的人數是 `items.length - head`。練習 2 就是寫這個佇列。

這個做法有個小缺點：已經離開的人還佔著陣列前面的格子。真正的程式語言會用**環狀緩衝區（ring buffer）**：陣列的尾巴接回開頭，前面空出來的格子可以重複使用，像迴轉壽司的輸送帶。

### 5. 佇列在哪裡

凡是「先到先處理」的地方，幾乎都有佇列：

- **印表機**：好幾個人同時按列印，印表機照送來的順序一份一份印。
- **客服電話**：「您的來電將依序為您轉接」。
- **Day 11 的 event loop**：先看一段會讓你意外的程式。

```ts
console.log("1：點餐");
setTimeout(() => {
  console.log("3：飲料好了");
}, 0);
console.log("2：先去旁邊等");
```

輸出：

```text
1：點餐
2：先去旁邊等
3：飲料好了
```

`setTimeout` 的意思是「等一下再執行這個函式」，最後的 `0` 是等幾毫秒。明明是等 0 毫秒，為什麼「3」還是最後才印？因為 `setTimeout` 不會馬上執行那個函式，而是把它放進一個**佇列**排隊。JavaScript 要先把目前這段程式跑完、call stack 清空了，才會從佇列的最前面拿出下一件工作來做。負責「一直從佇列拿工作出來做」的機制，就是 Day 11 會教的 **event loop**。

> ▶ 插畫：[`setTimeout` 的函式先去佇列排隊，等目前的程式跑完、call stack 清空才執行](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/11-stacks-and-queues/#story-cs11-event-loop-queue)

```mermaid
flowchart TD
  A["執行目前的程式<br/>印出 1"] -->|"遇到 setTimeout"| B["把函式放進佇列排隊"]
  B -->|"繼續執行目前的程式"| C["印出 2"]
  C -->|"程式跑完，call stack 清空"| D{"佇列裡<br/>有工作嗎？"}
  D -->|"有"| E["拿出最前面的函式執行<br/>印出 3"]
  E -->|"做完再看一次"| D
  D -->|"沒有"| F["等新的工作進來"]
```

### 6. 用堆疊解題

遇到「最近的那個」「一層包一層」，就想到堆疊。

**括號配對**（LeetCode 0020）：`([{}])` 是配好的，`([)]` 不是。從左往右讀，遇到左括號就 push；遇到右括號，就 pop 出最上面的左括號，看兩個是不是一對。最上面的那個，正好是「最近打開、還沒關上」的括號。讀完時堆疊必須是空的。

**後序運算式**：我們平常把運算子寫在兩個數字中間，`3 + 4`，這叫中序。把運算子寫在兩個數字**後面**，`3 4 +`，叫做**後序（postfix）**，也叫逆波蘭表示法。後序不需要括號：`(3 + 4) × 2` 寫成 `3 4 + 2 *`。用一個堆疊就能算出它：

1. 遇到數字：push。
2. 遇到運算子：pop 兩次，先拿到的是**右邊**的數字，後拿到的是左邊的；算完把結果 push 回去。
3. 讀完時，堆疊裡剩下的那一個數字就是答案。

`3 4 + 2 *` 的過程：

| 讀到 | 做什麼                         | 堆疊（右邊是頂端） |
| ---- | ------------------------------ | ------------------ |
| `3`  | push                           | 3                  |
| `4`  | push                           | 3 4                |
| `+`  | pop 出 4 和 3，push 3 + 4 = 7  | 7                  |
| `2`  | push                           | 7 2                |
| `*`  | pop 出 2 和 7，push 7 × 2 = 14 | 14                 |

答案是 14。CS 13 會講編譯器怎麼讀懂程式碼，計算機和編譯器裡都用得到這個技巧。

## 這門課裡哪裡出現過

- **Day 03 的 call stack 與 `push`**：一疊盤子就是堆疊，`push` 就是放上最上面。
- **Day 06 的 `throw` 與 `try`／`catch`**：錯誤沿著 call stack 往外傳，就是一直 pop，直到遇到 `catch`。Day 06 有一段動畫演示這個過程。
- **CS 08 的遞迴與堆疊溢位**：盤子疊太高。
- **CS 09 的插入與刪除**：`shift` 為什麼是 O(n)。
- **LeetCode [0020](../../leetcode/0020-valid-parentheses/README.md)**：括號配對，用陣列當堆疊。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/11
```

| 練習                                                       | 內容                                     | 類型 |
| ---------------------------------------------------------- | ---------------------------------------- | ---- |
| [`01-stack.ts`](exercises/01-stack.ts)                     | 打字與復原；算出後序運算式               | 必修 |
| [`02-queue.ts`](exercises/02-queue.ts)                     | 用「隊頭在第幾格」做出佇列；模擬排隊出餐 | 必修 |
| [`03-two-stack-queue.ts`](exercises/03-two-stack-queue.ts) | 用兩個堆疊做出佇列，數出每個值搬了幾次   | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-stack.ts`（必修）

用陣列當堆疊：陣列的最後面是頂端，`push` 放上去，`pop` 拿下來並回傳（堆疊是空的時候回傳 `undefined`）。

- **`undoTyping(steps)`**：依序打出每一段文字；遇到 `"UNDO"` 這一步，就收回最近一段還在的文字（已經沒有文字時，`"UNDO"` 什麼都不做）。回傳剩下的文字依序接成的一個字串。沒有任何步驟時回傳 `""`。
- **`evaluatePostfix(expression)`**：算出後序運算式。運算式由數字和 `+`、`-`、`*`、`/` 組成，彼此用一個空白隔開，運算子寫在它的兩個數字後面。`expression.split(" ")` 會在每個空白處把文字切開，例如 `"3 4 +".split(" ")` 是 `["3", "4", "+"]`。依序處理每一段：數字放進堆疊；運算子先 pop 出右邊的數字，再 pop 出左邊的數字，把「左 運算子 右」的結果放回堆疊。最後堆疊裡必須剛好剩下一個數字，它就是答案。`pop` 回傳的值和用索引取出的值，型別都會多一個 `undefined`，使用之前先用 `if` 排除。運算式不正確時丟出 `Error`：運算子遇到堆疊裡不到兩個數字，或最後剩下的不是剛好一個數字。

### 練習 2：`02-queue.ts`（必修）

做出第 4 節「人不動，店員動」的佇列。`items` 依序存著所有排過隊的人，`head` 是隊伍最前面那個人在第幾格，它前面的人都已經離開了。取出時把 `head` 往後移一格，不挪動任何人，所以 `dequeue` 不可以用 `shift`，測試會檢查。為了貼近佇列內部的做法，`enqueue` 和 `dequeue` 會直接改動傳進來的佇列。

- **`createQueue()`**：回傳一個空的佇列 `{ items: [], head: 0 }`。
- **`enqueue(queue, item)`**：把 `item` 排到最後面。
- **`dequeue(queue)`**：讀出第 `head` 格的人，把 `head` 加一，回傳那個人；佇列是空的（`head` 已經等於 `items.length`）時回傳 `undefined`，`head` 維持不變。
- **`queueSize(queue)`**：回傳還在排隊的人數，也就是 `items.length - head`。
- **`serveInOrder(events)`**：模擬手搖飲店。每個事件是一個客人的名字（排到隊伍最後面），或是 `"NEXT"`（最前面的客人拿到飲料離開；沒人在排時什麼都不做）。依客人拿到飲料的順序回傳他們的名字。用上面寫好的函式。

### 練習 3：`03-two-stack-queue.ts`（加練）

操作和練習 2 一樣，換一種做法：用兩個堆疊 `inbox` 和 `outbox` 做出佇列。對它們只能用 `push`、`pop` 和 `length`，不可以用 `shift`、`unshift`、`reverse`，測試會檢查 `dequeue`。`moves` 記錄到目前為止，總共有幾個值從 `inbox` 搬到 `outbox`。這些函式會直接改動傳進來的佇列。

- **`createQueue()`**：回傳一個空的佇列 `{ inbox: [], outbox: [], moves: 0 }`。
- **`enqueue(queue, item)`**：把 `item` push 進 `inbox`。
- **`dequeue(queue)`**：回傳最前面的值；佇列是空的時候回傳 `undefined`。如果 `outbox` 是空的，先把 `inbox` 的值一個一個 pop 出來、push 進 `outbox`，每搬一個就把 `moves` 加一（這樣順序會反過來，最早排隊的值會跑到 `outbox` 的最上面）；然後 pop `outbox`。`outbox` 不是空的時候不搬。

### 延伸挑戰（加練）

1. 寫一個 `isBalanced(text)`，判斷只有 `(` 和 `)` 的字串有沒有配好。先用一個計數器做，再想想：如果還有 `[]` 和 `{}`，為什麼計數器不夠，一定要用堆疊？做完再去寫 LeetCode 0020。
2. 練習 3 裡，連續 enqueue n 個值、再 dequeue n 次，`moves` 是多少？平均每次 dequeue 搬了幾個？用 CS 07 的方法，說出為什麼平均是 O(1)。
3. 用 `evaluatePostfix` 算 `"1 2 3 * +"` 和 `"1 2 + 3 *"`，再把這兩個運算式改寫成平常的中序寫法（需要括號的地方加上括號）。

## 面試會怎麼問

**問：堆疊和佇列有什麼不同？各舉一個用途。**

回答重點：堆疊後進先出，只從頂端放和拿，用在函式呼叫、復原、括號配對；佇列先進先出，從尾端進、從前端出，用在排隊處理工作，例如印表機、訊息佇列、event loop。

**問：用陣列做佇列時，為什麼不建議用 `shift` 取出？**

回答重點：`shift` 拿走第 0 格後，後面每一格都要往前挪，取一次是 O(n)。改成記住隊頭的位置、只移動索引，或用環狀緩衝區，取出就是 O(1)。

**問：怎麼用兩個堆疊做出一個佇列？**

回答重點：一個堆疊負責收、一個負責出。取出時如果「出」的堆疊是空的，就把「收」的堆疊全部倒過去，順序剛好反過來，最早進來的變成最上面。每個值最多只被搬一次，所以平均每次操作是 O(1)。

## 到了 Rust

Rust 的 `Vec` 本身就是一個堆疊：`push` 放上去，`pop` 拿下來。和 TypeScript 一樣，空的時候拿不到東西，但 Rust 回傳的是 `Option`：拿到了是 `Some(值)`，空的是 `None`，你必須先處理 `None` 的情況。

佇列在 Rust 裡用 `VecDeque`，它就是第 4 節講的環狀緩衝區，從前面或後面放和拿都是 O(1)。這是 Rust 的寫法，Rust 課會再教：

```rust
use std::collections::VecDeque;

let mut line = VecDeque::new();
line.push_back("小美");
line.push_back("阿明");
println!("{:?}", line.pop_front()); // Some("小美")
```

Rust 的錯誤也會沿著 call stack 往外傳，但方式不同：一般的錯誤是用回傳值一層一層交回去（Rust 課的 `Result`），只有真正無法繼續的嚴重錯誤（panic）才會像 `throw` 一樣，把一層一層的函式拿掉。

## 學術背景

用堆疊記住「函式做完要回到哪裡」，最早出現在 Alan Turing 1946 年為英國 ACE 電腦寫的設計報告，他把放上去和拿下來叫做 BURY（埋）和 UNBURY（挖出來）。1955 年，德國的 Friedrich L. Bauer 和 Klaus Samelson 提出用堆疊來計算數學式子，叫它「地窖」（Keller），並在 1957 年申請專利；同一年，澳洲的 Charles Hamblin 也獨立發表了同樣的方法，並把它和第 6 節的後序寫法連在一起。佇列的研究則來自電話：1909 年，丹麥工程師 A. K. Erlang 為哥本哈根電話公司計算「要幾條線路，打電話的人才不用等太久」，開啟了排隊理論，今天的網路、伺服器、客服中心都還在用。

## 選讀

- Aditya Bhargava，《Grokking Algorithms》第 3 章（英文）：用一疊便利貼講 call stack 和遞迴怎麼用到堆疊，接 CS 08。
- Philip Roberts，〈What the heck is the event loop anyway?〉（英文影片，約 26 分鐘）：用動畫看 call stack 和佇列怎麼一起合作。Day 11 之前看一次，Day 11 之後再看一次。

## 自我檢查清單

- [ ] 能說出後進先出和先進先出的差別，各舉一個生活例子。
- [ ] 能用陣列做出堆疊，並說出為什麼頂端放在最後面。
- [ ] 能說出 `throw` 之後，錯誤怎麼沿著 call stack 找到 `catch`。
- [ ] 能說出 `shift` 為什麼是 O(n)，以及記住隊頭位置為什麼是 O(1)。
- [ ] 能用堆疊說明括號配對與後序運算式怎麼算。
- [ ] `bun test cs/11` 全部通過。

## 下一課

[Day 07 — TypeScript 設計規範（一）＋第 1 週複習](../../day-07-ts-conventions-1/README.md)：副線的下一課是 CS 12 排序與搜尋，建議在 Day 07 之後讀，所以先回到主線。CS 12 會回到 CS 07 的步驟數，看看排序為什麼最快只能做到 O(n log n)。
