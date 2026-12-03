# CS 21 — 代數資料型別

> 電腦科學副線｜建議在 Day 17 之後｜約 50 分鐘

Day 17 教了 discriminated union、`Result` 和 `never` 窮盡檢查。這一課替它們找到正式的名字：**代數資料型別**。它只有兩種組合方式，一種是「每一項都要有」，一種是「幾種裡選一種」。學會用這兩種方式設計型別，很多錯誤在 `bun check` 就會被擋下來，不必等到執行時才發現。這也是副線的最後一課：Rust 的 `enum`、`match`、`Option`、`Result` 全部建立在這個觀念上。

## 學習目標

完成這一課後，你能夠：

- 用手搖飲點單的比喻，說出積型別和和型別的差別，並算出一個型別有幾種可能的值。
- 用 discriminated union 加 `switch` 依標籤取出各自的資料，並用 `never` 讓 `bun check` 找出漏掉的情況。
- 把「一堆選用屬性」改寫成和型別，讓不合法的狀態寫不出來。
- 用 `Option` 與 `Result` 表示「可能沒有」與「可能失敗」，說出它們和 `null`、`throw` 的差別。
- 用遞迴的和型別寫出運算式樹，並說出它到了 Rust 會變成什麼。

## 觀念說明

### 1. 積型別：每一題都要選

在手搖飲店點飲料，店員一定會問兩件事：甜度和冰塊。兩題都要回答，少一題，這杯就做不出來。Day 02 的物件型別就是這樣：每個屬性都要有值（選用屬性除外）。

```ts
type Sugar = "正常糖" | "少糖" | "半糖" | "微糖" | "無糖";
type Ice = "正常冰" | "少冰" | "微冰" | "去冰" | "熱";
type DrinkOrder = { sugar: Sugar; ice: Ice };
```

甜度有 5 種，每一種都可以配 5 種冰塊，所以點單有 5 × 5 = 25 種。一個型別「有幾種可能的值」，可以這樣算：

| 型別                                         | 可能的值               | 幾種           |
| -------------------------------------------- | ---------------------- | -------------- |
| `boolean`                                    | `true`、`false`        | 2              |
| `Sugar`                                      | 5 種甜度               | 5              |
| `{ a: boolean; b: boolean }`                 | 兩個屬性各 2 種        | 2 × 2 = 4      |
| `DrinkOrder`                                 | 每種甜度配每種冰塊     | 5 × 5 = 25     |
| `{ sugar: Sugar; ice: Ice; large: boolean }` | 再加一題「要不要大杯」 | 5 × 5 × 2 = 50 |

這種「每個欄位都要有，可能的數量相乘」的型別，叫做**積型別（product type）**，「積」就是數學裡的乘積。物件型別是最常見的積型別。

一題都沒有的點單呢？只有一種寫法：一張空白的單。就像連乘要從 1 開始乘，沒有任何欄位的型別剛好有 1 種值。

### 2. 和型別：從幾種裡選一種

結帳時，店員問：「現金、信用卡，還是悠遊卡？」三種只能選一種。而且每一種要的資料不一樣：現金不用多問；信用卡要記下末四碼；悠遊卡感應之後，機器會讀出卡號和餘額。Day 02 的 union 就是「其中一種」，每一種都可以是一個帶著自己資料的物件：

```ts
type Payment =
  | { kind: "cash" }
  | { kind: "card"; last4: string }
  | { kind: "easycard"; cardId: string; balance: number };
```

這次可能的數量是**相加**。拿同樣的甜度和冰塊來比：「甜度、冰塊都要選」是 5 × 5 = 25 種；「甜度或冰塊，只說一個」是 5 + 5 = 10 種。付款方式也一樣：`{ kind: "cash" }` 只有 1 種值；假設末四碼只能是 4 個數字，信用卡就有 0000 到 9999，共 10,000 種；「現金或信用卡」就是 1 + 10,000 = 10,001 種。

這種「幾種情況選一種，可能的數量相加」的型別，叫做**和型別（sum type）**，「和」是加法的和。用積型別和和型別組合出來的型別，合稱**代數資料型別（algebraic data type）**：就像代數用 × 和 + 把數字組合起來。它的英文縮寫 ADT 也常用來指另一個名詞「抽象資料型別（abstract data type）」，面試時聽到要看上下文。

下面這張圖是點一杯飲料的流程。甜度和冰塊兩題依序都要回答（積），付款方式只會走其中一條路（和）：

> ▶ 插畫：[點一杯飲料：甜度而且冰塊都要選，付款方式只選一種](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/21-algebraic-data-types/#story-cs21-order-flow)

```mermaid
flowchart TD
  A["點一杯飲料"] -->|"一定要選"| B["甜度：5 種選一種"]
  B -->|"一定要選"| C["冰塊：5 種選一種"]
  C -->|"結帳"| D{"付款方式？"}
  D -->|"現金"| E["不用多問"]
  D -->|"信用卡"| F["記下末四碼"]
  D -->|"悠遊卡"| G["感應卡片<br/>讀出卡號與餘額"]
  E -->|"付好了"| H["點單完成"]
  F -->|"付好了"| H
  G -->|"付好了"| H
```

重點：

- 積型別像「而且」（and）：甜度**而且**冰塊，兩題都要選。和型別像「或」（or）：現金**或**信用卡**或**悠遊卡，只選一種。
- 兩種可以互相包：`Payment` 是和型別，它裡面的悠遊卡那一種，本身是卡號和餘額組成的積型別。

### 3. 用標籤分辨，用 `switch` 取出資料

程式執行時，型別已經不見了（Day 17 步驟 2：型別檢查擋的是寫程式的時候，不是執行的時候）。所以由物件組成的和型別，每一種都要帶一個真的存在物件裡的**標籤**，執行時才分得出是哪一種。`Payment` 的標籤是 `kind`，這就是 Day 17 的 discriminated union，`kind` 是判別屬性。discriminated union 就是 TypeScript 寫和型別的方式。

```ts
function assertNever(value: never): never {
  throw new Error(`沒有處理到的情況：${JSON.stringify(value)}`);
}

function canPay(payment: Payment, price: number): boolean {
  switch (payment.kind) {
    case "cash":
      return true;
    case "card":
      // payment.last4 can be read here, payment.balance cannot
      return true;
    case "easycard":
      return payment.balance >= price;
    default:
      return assertNever(payment);
  }
}

console.log(canPay({ kind: "cash" }, 55)); // true
console.log(
  canPay({ kind: "easycard", cardId: "0012345678", balance: 30 }, 55),
); // false
```

「先看是哪一種，再取出那一種的資料」這個動作，叫做**模式比對（pattern matching）**。TypeScript 用 `switch` 加型別縮小來做；Rust、OCaml 這類語言（學術背景會介紹它們的祖先 ML）有內建的 `match`。下面這張圖是 `switch` 的每個 `case` 裡，`payment` 被縮小成什麼：

> ▶ 插畫：[`switch` 看標籤，每個 `case` 裡 `payment` 被縮小成哪一種](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/21-algebraic-data-types/#story-cs21-switch-narrowing)

```mermaid
flowchart TD
  A["payment 是 Payment<br/>三種之一，還不知道是哪一種"] -->|"看標籤"| B{"switch (payment.kind)"}
  B -->|"case &quot;cash&quot;"| C["縮小成現金那一種<br/>沒有其他資料"]
  B -->|"case &quot;card&quot;"| D["縮小成信用卡那一種<br/>可以讀 last4"]
  B -->|"case &quot;easycard&quot;"| E["縮小成悠遊卡那一種<br/>可以讀 cardId、balance"]
  B -->|"default"| F["什麼都不剩：never<br/>交給 assertNever"]
```

`never` 在這裡幫你做**窮盡檢查（exhaustiveness checking）**：確認每一種情況都處理到了。把上面的 `case "easycard":` 和它下一行刪掉，執行 `bun check`，錯誤會指向 `return assertNever(payment);` 那一行：

```text
error: TS2345: Argument of type '{ kind: "easycard"; cardId: string; balance: number; }' is not assignable to parameter of type 'never'.
```

錯誤訊息直接說出漏掉的是哪一種。哪天店裡多收 LINE Pay，在 `Payment` 加上第四種，每一個沒處理到它的 `switch` 都會被 `bun check` 點名。

### 4. 讓不合法的狀態寫不出來

假設想幫待辦事項記下完成的時間。直覺的寫法是加一個選用屬性：`{ title: string; done: boolean; doneAt?: string }`。可是這樣一來，`{ title: "買牛奶", done: false, doneAt: "2026-12-01" }` 也能通過 `bun check`，而它說不通：沒完成，卻有完成時間。`done` 有 2 種，`doneAt` 有「有」和「沒有」2 種，形狀共 2 × 2 = 4 種，其中只有 2 種合理：

> ▶ 插畫：[`done` 和 `doneAt` 的四種組合，改成和型別後只剩兩種](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/21-algebraic-data-types/#story-cs21-illegal-states)

```mermaid
flowchart TD
  A["done 和 doneAt<br/>的四種組合"] -->|"done: false<br/>沒有 doneAt"| B["還沒做"]
  A -->|"done: true<br/>有 doneAt"| C["某天做完了"]
  A -->|"done: false<br/>有 doneAt"| D["沒做完<br/>卻有完成時間"]
  A -->|"done: true<br/>沒有 doneAt"| E["做完了<br/>卻不知道哪天"]
  B -->|"改成和型別"| F["寫成 kind: &quot;open&quot;"]
  C -->|"改成和型別"| G["寫成 kind: &quot;done&quot;<br/>一定帶著 doneAt"]
  D -->|"改成和型別"| H["寫不出來<br/>bun check 擋下"]
  E -->|"改成和型別"| H
```

改成和型別，「完成時間」只放在「已完成」那一種裡面：

```ts
type TodoStatus = { kind: "open" } | { kind: "done"; doneAt: string };
type Todo = { title: string; status: TodoStatus };

const milk: Todo = { title: "買牛奶", status: { kind: "open" } };
const homework: Todo = {
  title: "寫作業",
  status: { kind: "done", doneAt: "2026-12-01" },
};
```

形狀只剩 1 + 1 = 2 種，兩種都合理。硬要寫出不合理的資料，`bun check` 會擋下來。寫 `status: { kind: "open", doneAt: "2026-12-01" }` 會得到：

```text
error: TS2353: Object literal may only specify known properties, and 'doneAt' does not exist in type '{ kind: "open"; }'.
```

寫 `status: { kind: "done" }` 則會得到 `TS2322`，訊息說 `doneAt` 是必填的（`Property 'doneAt' is missing`）。

這個設計原則叫做**讓不合法的狀態寫不出來（make illegal states unrepresentable）**：與其在執行時檢查資料合不合理，不如讓不合理的資料根本寫不出來。Day 17 的規範重點說「幾種情況之一」用 discriminated union，不要用一堆選用屬性讓呼叫的人猜哪些會同時出現，講的就是這件事。

### 5. `Option` 與 `Result`：可能沒有、可能失敗

**可能沒有**。Day 02 的 `string | undefined` 其實已經是和型別：「有一個文字」或「沒有」。Day 07 的 `strictNullChecks` 要求你先檢查再使用（`TS18048`），所以 TypeScript 不會讓你忘記「沒有」的情況。很多比較早的語言沒有這種檢查：存物件的變數隨時可能是 `null`，編譯器卻不要求檢查，忘了就在執行時當掉（學術背景會講這個「十億美元的錯誤」）。

既然如此，為什麼還要特別寫一個 `Option`？因為 `undefined` 有時候分不清楚：

```ts
const answers: (number | undefined)[] = [3, undefined, 5];
console.log(answers.find((answer) => answer === undefined)); // undefined: found it
console.log(answers.find((answer) => answer === 99)); // undefined: not found
```

兩行都印出 `undefined`，一個是「找到了，找到的值就是 `undefined`」，一個是「沒找到」。拿某個特別的值代表「沒有」也有同樣的問題：Day 05 的 `indexOf` 和 CS 12 提過的 LeetCode 0704，找不到時都回傳 −1；如果「找不到」回傳 0，又會和真的是 0 的值混在一起。把「有」和「沒有」寫成和型別的兩種，就不會混淆：

```ts
type Option<TValue> = { kind: "some"; value: TValue } | { kind: "none" };

function priceOf(name: string): Option<number> {
  if (name === "紅茶") {
    return { kind: "some", value: 30 };
  }
  if (name === "試喝杯") {
    return { kind: "some", value: 0 };
  }
  return { kind: "none" };
}

console.log(JSON.stringify(priceOf("試喝杯"))); // {"kind":"some","value":0}
console.log(JSON.stringify(priceOf("咖啡"))); // {"kind":"none"}
```

試喝杯的價錢是 0，但它是 `some`，和「菜單上沒有」的 `none` 分得清清楚楚。這個「可能沒有」的型別叫做 **Option**（也有語言叫它 Maybe）。到了 Rust，「可能沒有」一律用它表示，因為 Rust 沒有 `null`。

**可能失敗**。Day 17 的 `Result<TValue, TError>` 是同樣的想法：成功帶著 `value`，失敗帶著 `error`。它和 Day 06 的 `throw` 的差別：

| 比較                     | `throw`（Day 06）      | `Result`（Day 17）                         |
| ------------------------ | ---------------------- | ------------------------------------------ |
| 從函式簽名看得出會失敗嗎 | 看不出來               | 看得出來，回傳型別寫著                     |
| 忘了處理失敗會怎樣       | 執行時程式中斷         | `bun check` 擋下：沒檢查 `ok` 就讀 `value` |
| 適合的情況               | 交給很遠的地方統一處理 | 呼叫的人當下就要處理                       |

`Result` 是一個普通的值，可以放進陣列、傳來傳去。例如一張訂單有好幾個品項，每個數量各解析成一個 `Result`，再整理成「全部成功才算成功，有一個失敗就整張失敗」，這是練習 2 的 `collectResults`。

練習 2 還會用到一種新寫法：參數本身是函式時，型別寫成 `(value: TItem) => boolean`，意思是「收一個 `TItem`、回傳 `boolean` 的函式」，呼叫方式和一般函式一樣。

### 6. 遞迴的和型別：運算式樹與鏈結串列

CS 13 的語法樹，那時還沒學 discriminated union，只能用同一種節點型別，加上幾個選用屬性。這種寫法有第 4 節的老問題：數字節點也可以帶著左右兩邊；加法節點也可以少了右邊；每次讀左右兩邊之前，都得先用 `if` 檢查它們在不在。

用和型別，每一種節點只帶自己需要的東西。加法和乘法的形狀一樣（左右兩邊），所以寫成同一種，`kind` 是 `"add" | "mul"`：

```ts
type Expr =
  | { kind: "num"; value: number }
  | { kind: "add" | "mul"; left: Expr; right: Expr }
  | { kind: "neg"; operand: Expr };
```

`Expr` 的定義裡用到 `Expr` 自己，這叫做遞迴的和型別。`(1 + 2) * -3` 是一棵這樣的樹，箭頭上寫的是屬性名稱：

> ▶ 插畫：[`(1 + 2) * -3` 一層一層長成運算式樹](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/21-algebraic-data-types/#story-cs21-expr-tree)

```mermaid
flowchart TD
  A["mul"] -->|"left"| B["add"]
  A -->|"right"| C["neg"]
  B -->|"left"| D["num 1"]
  B -->|"right"| E["num 2"]
  C -->|"operand"| F["num 3"]
```

型別遞迴，處理它的函式也就遞迴（CS 08）：每一種一個 `case`，遇到比較小的部分就呼叫自己。兩個 `case` 要做一樣的事時，可以疊在一起寫：

```ts
function countNumbers(expr: Expr): number {
  switch (expr.kind) {
    case "num":
      return 1;
    case "add":
    case "mul":
      return countNumbers(expr.left) + countNumbers(expr.right);
    case "neg":
      return countNumbers(expr.operand);
    default:
      return assertNever(expr);
  }
}

// (1 + 2) * -3
const example: Expr = {
  kind: "mul",
  left: {
    kind: "add",
    left: { kind: "num", value: 1 },
    right: { kind: "num", value: 2 },
  },
  right: { kind: "neg", operand: { kind: "num", value: 3 } },
};
console.log(countNumbers(example)); // 3
```

CS 09 的鏈結串列也是遞迴的和型別。`ListNode | null` 就是「一個節點」或「空的」兩種，`null` 扮演了「空的」那一種。用標籤寫出來是這樣：

```ts
type List = { kind: "empty" } | { kind: "node"; value: string; next: List };
```

## 這門課裡哪裡出現過

- **Day 02 的物件型別、union 與選用屬性**：分別是積型別、和型別，以及第 4 節要小心的寫法。`Member` 的 `nickname: string | null` 是一個小小的和型別。
- **Day 06 的 `throw`**：第 5 節拿它和 `Result` 比較。
- **Day 07 的 `strictNullChecks`**：TypeScript 不讓你忘記 `null` 和 `undefined` 的方法。
- **Day 17 的 `Result`、`Command` 與 `assertNever`**：這一課的主角。主線的 `TodoService.list` 用 `switch (filter)` 加 `assertNever(filter)` 收尾，就是第 3 節的窮盡檢查。
- **Day 05 的 `indexOf` 與 CS 12 的二分搜尋**：找不到時回傳 −1，是藏起來的和型別；CS 12 的「到了 Rust」裡，`binary_search` 直接回傳 `Result`。
- **CS 13 的語法樹**：第 6 節把它寫成正確的和型別。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/21
```

| 練習                                                           | 內容                                                        | 類型 |
| -------------------------------------------------------------- | ----------------------------------------------------------- | ---- |
| [`01-product-and-sum.ts`](exercises/01-product-and-sum.ts)     | 算積型別與和型別的數量；用 `switch` 與 `never` 描述付款方式 | 必修 |
| [`02-option-and-result.ts`](exercises/02-option-and-result.ts) | `Option` 的三個工具函式；用 `Result` 解析與整理數量         | 必修 |
| [`03-expression-tree.ts`](exercises/03-expression-tree.ts)     | 運算式樹：計算、轉成文字、化簡                              | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-product-and-sum.ts`（必修）

練第 1、2 節的數量計算，以及第 3 節的 `switch` 與 `never` 檢查。`Payment` 型別與 `assertNever` 已經寫好。

- **`countCombinations(optionCounts)`**：`optionCounts` 列出點單上每一題有幾個選項。每一題都要選（積型別），所以點單的種類是所有數字相乘。空陣列回傳 `1`：一題都沒有時只有一種點單，就是空白的單。
- **`countChoices(optionCounts)`**：這次只從其中一組裡選一個（和型別），所以選法是所有數字相加。空陣列回傳 `0`：沒有東西可以選。
- **`describePayment(payment)`**：用一行文字描述付款方式。用 `switch (payment.kind)`，每一種 `kind` 一個 `case`，最後加上 `default: return assertNever(payment);`，測試會檢查有呼叫 `assertNever`。三種文字：`cash` 是 `"現金"`；`card` 是 `"信用卡（末四碼 1234）"`；`easycard` 是 `"悠遊卡 0012345678（餘額 150 元）"` 這種格式。

### 練習 2：`02-option-and-result.ts`（必修）

練第 5 節的 `Option` 與 `Result`，兩個型別已經寫好。參數型別寫成 `(value: TItem) => boolean` 的是一個函式：收一個 `TItem`、回傳 `boolean`，呼叫方式和一般函式一樣，例如 `predicate(value)`。

- **`findFirst(values, predicate)`**：回傳第一個讓 `predicate` 回傳 `true` 的值，形狀是 `{ kind: "some", value }`。沒有任何值符合（或陣列是空的）時，回傳 `{ kind: "none" }`。陣列裡的值本身可能就是 `undefined`：符合條件的正是它時，要回傳 `{ kind: "some", value: undefined }`。所以用 `for...of` 一個一個看，一找到就回傳。
- **`mapOption(option, fn)`**：是 `some` 時，用裡面的值呼叫 `fn`，回傳 `{ kind: "some", value: fn 的回傳值 }`。是 `none` 時回傳 `{ kind: "none" }`，而且完全不呼叫 `fn`。
- **`unwrapOr(option, fallback)`**：是 `some` 就回傳裡面的值，是 `none` 就回傳 `fallback`。
- **`parseQuantity(text)`**：讀出客人要幾杯。先用 `text.trim()` 去掉前後的空白，再依照下面的順序檢查，回傳第一個不通過的錯誤：
  1. 什麼都不剩：錯誤是 `"請輸入數量"`。
  2. 不是整數（先用 `Number()` 轉換，再用 `Number.isInteger` 檢查）：錯誤是 `"「<text>」不是整數"`，`<text>` 換成去掉空白後的文字，例如 `"「abc」不是整數"`。
  3. 小於 1：錯誤是 `"數量至少 1 杯"`。
  4. 大於 20：錯誤是 `"一次最多 20 杯"`。

  全部通過就回傳 `{ ok: true, value: 數量 }`。

- **`collectResults(results)`**：每個結果都成功時，回傳一個成功，`value` 是所有值依原本順序組成的陣列。否則回傳第一個失敗（最靠近陣列開頭的那一個）。空陣列算成功，`value` 是空陣列。不可以改動傳進來的陣列。自己做的陣列要寫明型別：`const values: TValue[] = []`。

### 練習 3：`03-expression-tree.ts`（加練）

練第 6 節的遞迴和型別。`Expr` 型別與 `assertNever` 已經寫好。型別裡用到自己，所以函式要對比較小的部分呼叫自己（CS 08）。在 `case` 裡宣告變數時，像 Day 05 的 Todo CLI 一樣，用大括號把那個 `case` 包起來：`case "add": { ... }`。不包的話，兩個 `case` 都宣告 `const left` 會互相衝突。

- **`evaluate(expr)`**：算出運算式的值。用 `switch (expr.kind)`，最後加上 `assertNever`：`num` 是它的值；`add` 把兩邊的值相加；`mul` 把兩邊的值相乘；`neg` 是 `operand` 的值加上負號。
- **`show(expr)`**：把運算式變成文字。`num` 是數字本身，例如 `"3"`、`"2.5"`；`add` 是 `"(<left> + <right>)"`，`+` 前後各一個空格；`mul` 是 `"(<left> * <right>)"`，`*` 前後各一個空格；`neg` 是 `"-<operand>"`，中間沒有空格。每個 `add` 和 `mul` 都有自己的一對括號，最外層也一樣。
- **`simplify(expr)`**：回傳一個值相同、但比較簡單的運算式。不可以改動傳進來的運算式：有變動的地方要做新的物件，`num` 節點可以原封不動地回傳。先化簡比較小的部分，再套用規則：
  - `num`：維持原樣。
  - `neg`：化簡它的 `operand`，外面的 `neg` 保留。這一題不把 `neg` 變成數字。
  - `add` 和 `mul`：先化簡兩邊，再依序檢查：
    1. 兩邊都是 `num`：回傳一個 `num`，值是算出來的答案。
    2. `add` 的任一邊是數字 0（`value` 是 0 的 `num`）：回傳另一邊。
    3. `mul` 的任一邊是數字 0：回傳數字 0。
    4. `mul` 的任一邊是數字 1：回傳另一邊。
    5. 都不是：回傳同一種 `kind`，兩邊換成化簡後的結果。

### 延伸挑戰（加練）

1. 在練習 3 的 `Expr` 加上減法 `{ kind: "sub"; left: Expr; right: Expr }`。先執行 `bun check`，看它指出哪幾個 `switch` 要補，再一個一個補上。
2. 把 CS 09 的鏈結串列改寫成第 6 節的 `List`，用 `switch` 與遞迴寫出 `size(list)`。
3. 另外寫一個 `showMinimal(expr)`，只在需要時加括號：`1 + 2 * 3` 不需要，`(1 + 2) * 3` 需要。什麼情況一定要加括號？

## 面試會怎麼問

**問：什麼是代數資料型別？積型別和和型別差在哪裡？**

回答重點：用「積」和「和」兩種方式組合出來的型別。積型別是每個欄位都要有，像物件型別（Rust 裡叫 struct），可能的值的數量相乘；和型別是幾種情況選一種，每一種可以帶不同的資料，像 TypeScript 的 discriminated union、Rust 的 `enum`，數量相加。

**問：為什麼 null 被稱為「十億美元的錯誤」？有什麼替代做法？**

回答重點：很多語言裡任何參考都可能是 null，編譯器卻不要求檢查，忘了檢查就在執行時當掉。替代做法是把「可能沒有」寫進型別：TypeScript 的 `strictNullChecks` 讓 `string | null` 和 `string` 是不同的型別；Rust 沒有 null，用 `Option<T>`，不處理 `None` 就拿不到裡面的值。

**問：「讓不合法的狀態寫不出來」是什麼意思？舉個例子。**

回答重點：設計型別時，讓不合理的資料組合根本寫不出來，而不是靠執行時檢查。例如待辦事項用 `done: boolean` 加選用的 `doneAt`，會出現「沒完成卻有完成時間」；改成和型別 `{ kind: "open" } | { kind: "done"; doneAt: string }`，這種資料連型別檢查都過不了。

## 到了 Rust

Rust 的 `enum` 就是和型別，每一種可以帶自己的資料；`match` 就是內建的模式比對。這是 Rust 的寫法，Rust 課會再教：

```rust
enum Payment {
    Cash,
    Card { last4: String },
    EasyCard { card_id: String, balance: u32 },
}

fn can_pay(payment: &Payment, price: u32) -> bool {
    match payment {
        Payment::Cash => true,
        Payment::Card { .. } => true,
        // `*` reads the number that `balance` points to
        Payment::EasyCard { balance, .. } => *balance >= price,
    }
}
```

- `match` 必須處理每一種，而且不用自己寫 `assertNever`：少一種，編譯器直接拒絕，錯誤代碼是 `E0004`（non-exhaustive patterns）。
- Rust 沒有 `null`。標準函式庫的 `Option<T>`（`Some(值)` 或 `None`）和 `Result<T, E>`（`Ok(值)` 或 `Err(錯誤)`）就是練習 2 的那兩個型別。CS 11 看過 `Vec` 的 `pop` 回傳 `Option`，CS 12 看過的 `binary_search` 回傳 `Result`。
- 可以預期的失敗，Rust 用 `Result` 回傳。寫 `let cups = parse_quantity(text)?;` 時，結尾的 `?` 是「成功就取出值，失敗就把錯誤直接回傳出去」的簡寫，省掉一層層的 `if`。
- 遞迴的 `enum` 要用 CS 08 提過的 `Box`，把裡面那一層放到記憶體的另一個地方：

  ```rust
  enum Expr {
      Num(f64),
      Add(Box<Expr>, Box<Expr>),
      Mul(Box<Expr>, Box<Expr>),
      Neg(Box<Expr>),
  }
  ```

## 學術背景

把資料型別看成用「積」和「和」組合出來的想法，來自英國愛丁堡大學。1970 年代，Robin Milner 的研究團隊為定理證明系統 LCF 設計了 ML 語言（名字來自 Meta Language）。1980 年，同在愛丁堡的 Rod Burstall、David MacQueen、Don Sannella 發表論文〈Hope: An Experimental Applicative Language〉，Hope 語言沿用 ML 的型別，並加入可以自己定義的資料型別。1983 年起，Milner 把這些想法整合成 Standard ML，讓「資料型別加上用模式比對分情況處理」普及開來；Rust 的官方參考手冊列出影響它的語言時，就寫著代數資料型別與模式比對來自 Standard ML 與 OCaml。另一條線是 `null`：CS 12 提過的快速排序發明人 Tony Hoare，2009 年在倫敦的 QCon 研討會上，把他 1965 年設計 ALGOL W 語言時加入的 null 參考，稱為他「十億美元的錯誤」：因為太容易實作而加了進去，四十年來造成數不清的錯誤與當機。2010 年，Jane Street 公司的 Yaron Minsky 在美國東北大學與哈佛大學的客座演講〈Effective ML〉中，提出了「make illegal states unrepresentable」這句話，成為用型別設計資料時最常被引用的原則。

## 選讀

- Scott Wlaschin，〈Designing with types〉系列（英文，網站 F# for Fun and Profit，範例是 F# 語言）：其中〈Making illegal states unrepresentable〉一篇，用聯絡人資料的例子（至少要有 email 或地址其中一個）示範第 4 節的改寫，寫法和 TypeScript 很接近。
- 《The Rust Programming Language》第 6 章〈Enums and Pattern Matching〉（英文，Rust 官方的免費線上書）：Rust 課 R06 的預習。講 `Option` 的段落引用了 Hoare 那段話，並說明 Rust 為什麼沒有 null。

## 自我檢查清單

- [ ] 能用手搖飲點單說出積型別和和型別的差別，並算出 `{ sugar: Sugar; ice: Ice }` 和 `Sugar | Ice` 各有幾種值。
- [ ] 能說出 discriminated union 的標籤為什麼要真的存在物件裡，並用 `switch` 取出各自的資料。
- [ ] 能說出 `assertNever` 怎麼讓 `bun check` 找出漏掉的情況。
- [ ] 能把「`done` 加選用的 `doneAt`」改寫成和型別，並說出它擋下了哪兩種不合理的資料。
- [ ] 能說出 `Option` 比 `undefined` 或 −1 好在哪裡，以及 `Result` 和 `throw` 各適合什麼情況。
- [ ] 能說出 Rust 的 `enum`、`match`、`Option`、`Result` 各對應到這一課的哪個觀念。
- [ ] `bun test cs/21` 全部通過。

## 下一課

[三週之後的學習路線](../../ROADMAP.md)：這是副線的最後一課。TS 課之後規劃了一門 Rust 課，其中 R06（`enum` 與模式比對）和 R07（`Result` 與 `?`）直接建立在這一課上；在那之前，先照學習路線繼續往前。
