# Day 01 — 環境、變數與基本型別

> 第 1 週｜基礎｜必修約 60 分鐘，加練可到 3 小時

## 學習目標

完成今天的課程後，你能夠：

- 用 `bun run` 執行一支 TypeScript 程式，用 `bun check` 檢查型別。
- 說出「執行」與「型別檢查」是兩件不同的事。
- 用 `const` 與 `let` 宣告變數，並說出兩者的差別。
- 使用三種基本型別：`string`、`number`、`boolean`。
- 看懂一則 TypeScript 型別錯誤訊息。

## 時間分配

| 區塊 | 內容                   | 時間        |
| ---- | ---------------------- | ----------- |
| 必修 | 觀念說明＋圖解         | 20 分鐘     |
| 必修 | 逐步解說（範例 01–04） | 20 分鐘     |
| 必修 | 練習 01、02            | 20 分鐘     |
| 加練 | 練習 03、延伸挑戰      | 30–120 分鐘 |

## 觀念說明

### 1. TypeScript 是什麼

CS 05 說過，TypeScript 是「加上型別的 JavaScript」。CS 02 說過，型別（type）告訴電腦「這串位元要用什麼規則讀」。寫程式時，型別說明一個值是哪一種資料：文字、數字，還是真假值。

電腦實際執行的是 JavaScript。型別只在你寫程式、檢查程式時有用，執行前會被整個拿掉。所以同一支 `.ts` 檔案（副檔名 `.ts` 代表 TypeScript 程式）有兩條路可以走，就是 CS 05 最後那張圖裡，從 `hello.ts` 出發的那兩條路。下面用一個故意寫錯型別的檔案，把兩條路各走一次（這個檔案在逐步解說的步驟 4 會親手試）：

> ▶ 插畫：[同一個有型別錯誤的檔案，打 `bun run` 和打 `bun check` 各會發生什麼事](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-01/#story-day01-run-vs-check)

```mermaid
flowchart LR
  A["hello.ts<br/>你寫的 TypeScript"] -->|"在終端機打指令"| B{"用哪個指令？"}
  B -->|"bun run"| C["拿掉型別標註<br/>變成 JavaScript"]
  C -->|"交給引擎"| D["執行程式"]
  D -->|"執行結束"| E["終端機印出結果"]
  B -->|"bun check"| F["檢查型別"]
  F -->|"檢查完"| G["列出型別錯誤<br/>不會執行程式"]
```

在執行之前先檢查型別，就是 CS 05 說的靜態型別檢查，這門課簡稱**型別檢查（type checking）**。重點：

- `bun run` 只負責執行，**不會**幫你檢查型別。型別寫錯，它照樣跑。
- `bun check` 只負責檢查型別，**不會**執行程式。
- 專業的做法是兩個都跑：先 `bun check` 確認沒有型別錯誤，再 `bun run`。

### 2. 變數：幫值取名字

寫程式時常常要記住一個值，之後再拿出來用，例如課程名稱、已經完成了幾天。做法是替這個值取一個名字，就像在東西上貼一張名牌：之後叫這個名字，就拿得到那個值。這種「一個名字指向一個值」叫做**變數（variable）**。CS 04 說過，值實際上放在記憶體的某個位址；名字是寫給人看的，位址交給電腦去記。

第一次替一個值取名字，叫做**宣告（declaration）**。宣告要用一個**關鍵字**（keyword）開頭：關鍵字是 TypeScript 保留下來、有特別意思的英文字，不能拿來當名字。宣告變數的關鍵字有兩個：

| 關鍵字  | 名字之後能不能指向別的值 | 什麼時候用                 |
| ------- | ------------------------ | -------------------------- |
| `const` | 不能                     | 預設都用這個               |
| `let`   | 可以                     | 確定這個值之後會改變時才用 |

把一個值交給一個名字，叫做**指派（assign）**，寫成等號 `=`。這裡的 `=` 不是數學的「等於」，而是「把右邊的值交給左邊的名字」。

用 `let` 宣告的變數可以**重新指派（reassign）**：把名牌撕下來，貼到另一個值上。下圖是 `completedDays` 從 0 改成 1：

> ▶ 插畫：[名牌 `completedDays` 從值 0 撕下來，貼到值 1 上](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-01/#story-day01-let-reassign)

```mermaid
flowchart LR
  subgraph s1["let completedDays = 0"]
    n1["completedDays"] --> v1(["0"])
  end
  subgraph s2["completedDays = 1"]
    n2["completedDays"] --> v2(["1"])
  end
  s1 -->|"重新指派"| s2
```

用 `const` 宣告的變數不能重新指派，名牌一貼上就撕不下來：

> ▶ 插畫：[`courseName` 鎖定在一個值上，想改指向別的值會被 `bun check` 擋下](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-01/#story-day01-const-lock)

```mermaid
flowchart LR
  n["courseName"] ==>|"鎖定，不能改指向別的值"| v(["TypeScript 入門"])
```

### 3. 三種基本型別

| 型別      | 代表什麼               | 範例                  |
| --------- | ---------------------- | --------------------- |
| `string`  | 文字                   | `"買牛奶"`、`"Hello"` |
| `number`  | 數字（整數與小數都是） | `15`、`3.14`、`-2`    |
| `boolean` | 真假值                 | `true`、`false`       |

- `string`（字串）的名字來自「一串字元」。文字要用引號包起來，TypeScript 才知道 `"買牛奶"` 是一段文字，不是一個變數的名字。這門課用雙引號，步驟 3 會看到另一種用反引號的寫法。
- `number` 就是 CS 02 講的浮點數，整數和小數都用它，所以 `0.1 + 0.2` 在這裡也不會剛好是 `0.3`。
- `boolean` 就是 CS 03 的布林值，只有 `true`（真）和 `false`（假）兩個值。

打程式之前先注意輸入法：程式裡的符號（引號、反引號、分號、括號、等號）都要用英文輸入法打。開著注音打出來的「；」「（」「＂」是全形符號，看起來很像，TypeScript 卻看不懂，`bun check` 會回報 `Invalid character`。Mac 按 Caps Lock 可以在注音和英文之間切換；只有引號裡面的中文字才用注音打。

一行變數宣告可以拆成四個部分。最後的分號 `;` 代表「這一句結束了」，就像中文的句號：

```text
const title: string = "買牛奶";
  │     │      │         │
  │     │      │         └─ 值（value）
  │     │      └─ 型別標註（type annotation）：這個變數只能放文字
  │     └─ 名稱（name）
  └─ 關鍵字（keyword）：const 或 let
```

型別標註可以省略。看到 `0`，TypeScript 自己就判斷得出這是數字，不用你寫出來，這叫做**型別推論（type inference）**：

```ts
let completedDays = 0; // TypeScript infers: number
```

這一行後面的 `//` 和它右邊的文字，叫做**註解（comment）**：寫給人看的說明，電腦會直接跳過。這門課程式裡的註解用英文寫，課文會用中文解釋同一件事；上面這行註解的意思是「TypeScript 推論出：number」。

### 4. 型別檢查怎麼保護你

當你把一個值指派給變數，TypeScript 會比對「值的型別」和「變數的型別」：

> ▶ 插畫：[`bun check` 比對 `"three"` 和 `completedDays` 的型別，不符合就回報 `TS2322`](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-01/#story-day01-type-check)

```mermaid
flowchart TD
  A["completedDays = &quot;three&quot;"] -->|"bun check 開始比對"| B{"值的型別<br/>符合變數的型別嗎？"}
  B -->|"符合"| C["通過檢查"]
  B -->|"不符合：string 放不進 number"| D["回報錯誤 TS2322<br/>程式還沒執行就發現問題"]
```

沒有型別的話，這種錯誤要等到程式跑起來、算出奇怪的結果才會被發現，就像 CS 05 那個算出 `NaN` 的例子。

## 逐步解說

以下每一步對應 `examples/` 裡的一個檔案。請在終端機裡執行指令，執行前先 `cd` 到課程資料夾，也就是 CS 06 最後走進去的 `ts-engineer-bootcamp`。課文說的「專案根目錄」，指的就是這個資料夾。

如果本機學習模式還開著，那個終端機要留給它，不要在裡面打別的指令，也不要按 <kbd>Ctrl</kbd>+<kbd>C</kbd>。在終端機按 <kbd>⌘</kbd>+<kbd>N</kbd> 另開一個視窗，打 `cd ~/Desktop/ts-engineer-bootcamp`，再打下面的指令。要修改範例檔時，用 VS Code 打開課程資料夾來改；學習模式的編輯器只能改練習檔。

### 步驟 1：執行第一支程式

檔案：[`examples/01-hello.ts`](examples/01-hello.ts)

```bash
bun run day-01-setup-variables-types/examples/01-hello.ts
```

1. `console.log(...)` 會把括號裡的值印到終端機。`console` 原意是控制台，在 Bun 裡，它印出的東西會出現在終端機；`log` 是記錄。先把它當成「印出來」的固定寫法。
2. `1 + 2` 是數字相加，結果是 `3`。
3. `"1" + "2"` 是文字相接，結果是 `"12"`。同一個 `+`，遇到不同型別會做不同的事，這就是型別重要的原因。

### 步驟 2：`const` 與 `let`

檔案：[`examples/02-variables.ts`](examples/02-variables.ts)

```bash
bun run day-01-setup-variables-types/examples/02-variables.ts
```

1. `const courseName = ...` 宣告一個不會再改的名字。
2. `let completedDays = 0` 宣告一個之後會改的名字。
3. `completedDays = 1` 是重新指派，注意這一行**沒有** `let`。`let` 只在第一次宣告時寫。
4. `completedDays = completedDays + 1` 先算等號右邊（`1 + 1`），再把結果放回左邊的名字。
5. 檔案最後有一行被註解掉的程式：開頭加了 `//`，電腦就把整行當成註解跳過。這是「先留著一行程式，但暫時不讓它執行」的常用做法。把開頭的 `//` 刪掉，然後執行 `bun check`，你會看到錯誤 `TS2588`。看完記得把 `//` 加回去。

### 步驟 3：基本型別與樣板字串

檔案：[`examples/03-basic-types.ts`](examples/03-basic-types.ts)

```bash
bun run day-01-setup-variables-types/examples/03-basic-types.ts
```

1. 前三行示範型別標註的寫法：`名稱: 型別 = 值`。
2. 接著示範型別推論：沒寫型別，TypeScript 自己判斷。
3. `typeof` 可以在執行時查出一個值的型別，結果是一段文字，例如 `"number"`；印出來時看不到引號，只會看到 `number`。
4. 樣板字串（template literal）像一句留了空位的句子，例如「＿＿先生／小姐您好」，空位填上名字就完成了。它用反引號 `` ` `` 包起來（鍵盤左上角、數字 1 左邊那個鍵，要用英文輸入法），裡面的 `${...}` 就是空位，會被換成變數的值。
5. 最後示範型別轉換（type conversion），也就是把一個值換成另一種型別：`Number("42")` 把文字轉成數字，`String(42)` 把數字轉成文字。

> ▶ 動畫演示：[每個變數帶著什麼型別，以及 `let` 的變數怎麼重新指派](https://vincentlin0619.github.io/ts-engineer-bootcamp/day-01/#anim-day01-variables)

### 步驟 4：看懂型別錯誤

檔案：[`examples/04-type-errors.ts`](examples/04-type-errors.ts)

這個檔案故意放了一個型別錯誤，並用 `// @ts-expect-error` 這行註解告訴 TypeScript「我知道下一行有錯」，所以整個專案的檢查仍然會通過。

1. 先執行它，觀察程式照樣跑完，還印出了不合理的結果：

   ```bash
   bun run day-01-setup-variables-types/examples/04-type-errors.ts
   ```

2. 用 VS Code 打開這個檔案，把 `// @ts-expect-error` 那一行刪掉並存檔，然後檢查型別：

   ```bash
   bun check day-01-setup-variables-types/examples/04-type-errors.ts
   ```

3. 你會看到這則錯誤。讀法如下：

   ```text
   error: TS2322: Type 'string' is not assignable to type 'number'.
          │            │                                   │
          │            │                                   └─ 變數要的型別
          │            └─ 你給的值的型別
          └─ 錯誤代碼，可以拿去搜尋
   ```

4. 看完把那一行註解加回去，讓專案恢復成可通過檢查的狀態。

這一步的結論：`bun run` 不會攔下型別錯誤，`bun check` 才會。

## 規範重點

- **預設用 `const`**，只有確定會重新指派時才用 `let`。讀程式的人看到 `const` 就知道這個值不會變。
- **不要用 `var`**。它是舊的寫法，行為容易出錯。
- **變數名稱用 camelCase**：第一個字小寫，之後每個字的開頭大寫，例如 `completedDays`、`courseName`。大寫字母像駱駝的駝峰，所以叫 camelCase。
- **名稱要說明內容**。寫 `completedDays`，不要寫 `d` 或 `x`。
- **能推論就不必標註**。`let count = 0` 已經夠清楚，不需要寫成 `let count: number = 0`。今天的範例為了教學才特別標註。

## 常見錯誤

| 錯誤訊息                                                    | 原因                                         | 修法                                    |
| ----------------------------------------------------------- | -------------------------------------------- | --------------------------------------- |
| `TS2588: Cannot assign to 'x' because it is a constant.`    | 對 `const` 變數重新指派                      | 確定會改變就改用 `let`                  |
| `TS2322: Type 'string' is not assignable to type 'number'.` | 值的型別和變數的型別不符                     | 給對的型別的值，或用 `Number(...)` 轉換 |
| `TS2451: Cannot redeclare block-scoped variable 'x'.`       | 同一個名字宣告了兩次                         | 重新指派時不要再寫 `let`                |
| 算出 `"12"` 而不是 `3`                                      | 把文字當數字相加                             | 先用 `Number(...)` 轉成數字             |
| `TS1127: Invalid character.`                                | 用注音輸入法打出了全形符號，例如「；」「（」 | 切換成英文輸入法，重打那個符號          |

## 練習

練習檔在 `exercises/`。每個檔案裡標著 `TODO` 的地方就是你要改的地方。

每個練習檔旁邊都有一個 `.test.ts` 檔，叫做**測試（test）**：另一支程式，會自動拿幾個例子去跑你寫的程式，檢查答案對不對。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test day-01
```

`pass` 是通過，`fail` 是失敗。還沒寫的題目會顯示 `fail`，這是正常的。用本機學習模式（CS 06 最後打開的網頁）的話，每個練習的編輯器下面都有「執行測試」按鈕，效果一樣。

| 練習                                           | 內容                       | 類型 |
| ---------------------------------------------- | -------------------------- | ---- |
| [`01-variables.ts`](exercises/01-variables.ts) | 宣告變數、重新指派         | 必修 |
| [`02-sentences.ts`](exercises/02-sentences.ts) | 樣板字串、數字運算         | 必修 |
| [`03-todo-line.ts`](exercises/03-todo-line.ts) | 把一筆待辦事項組成一行文字 | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-variables.ts`（必修）

改三個變數的值，再把一個變數重新指派。每一行開頭的 `export` 要留著：測試檔靠它讀到你的變數，Day 06 會解釋 `export`。

- **`learnerName`**：把 `""` 換成你的名字。
- **`courseDays`**：把 `0` 換成這門課的天數。這門課有 17 天。
- **`hasRunFirstProgram`**：執行過你的第一個程式之後，把 `false` 換成 `true`。
- **`hoursPerDay`**：在 `TODO` 那一行的下一行把 `hoursPerDay` 重新指派，讓它變成 `3`。

### 練習 2：`02-sentences.ts`（必修）

練樣板字串與數字運算。三個函式（function）的外殼已經寫好。函式是一段有名字、可以重複使用的程式，像一台果汁機：放進材料，就拿到果汁，Day 03 才會詳細教。現在只要把每個函式裡 `throw new Error(...)` 那一行，換成一行以 `return` 開頭的程式；`return` 的意思是「把結果交出去」。檔案開頭有一個寫好的例子可以對照。

- **`describeCourse(courseName, days)`**：用樣板字串把課程名稱和天數組成一句話，例如 `TypeScript 入門 共 17 天`。
- **`toTotalMinutes(hours, minutes)`**：把幾小時幾分鐘換算成總共幾分鐘。`toTotalMinutes(1, 30)` 是 `90`。
- **`addAsNumbers(first, second)`**：`first` 和 `second` 都是文字。先用 `Number(...)` 把兩個都轉成數字再相加，不要讓文字接在一起。`addAsNumbers("2", "3")` 是 `5`。

### 練習 3：`03-todo-line.ts`（加練）

把一筆待辦事項寫成一行文字。今天的一筆待辦事項還是三個分開的值，到 Day 02 才會合成一個 `Todo` 型別。

- **`formatTodoLine(title, minutes, done)`**：用樣板字串把三個值組成一行，例如 `買牛奶（15 分鐘）完成：false`。
- **`remainingMinutes(estimatedMinutes, workedMinutes)`**：算出做了一段時間之後還剩幾分鐘。`remainingMinutes(15, 10)` 是 `5`。

### 延伸挑戰（加練）

1. 在 `examples/` 新增一個自己的檔案，用變數描述你今天的三件待辦事項，並印出來。
2. 故意寫出「常見錯誤」表格裡的每一種錯誤，用 `bun check` 確認錯誤訊息和表格相符，然後修好它。

## 自我檢查清單

- [ ] 我能說出 `bun run` 和 `bun check` 各自做什麼。
- [ ] 我能說出 `const` 和 `let` 的差別，並知道預設該用哪一個。
- [ ] 我能分辨 `string`、`number`、`boolean`。
- [ ] 我能解釋為什麼 `"1" + "2"` 的結果是 `"12"`。
- [ ] 我看得懂 `TS2322` 這則錯誤在說什麼。
- [ ] `bun test day-01` 全部通過。

## 下一課

[Day 02 — 型別系統](../day-02-type-system/README.md)：今天用三個獨立的變數描述一件待辦事項，明天會把它們組合成一個 `Todo` 型別。
