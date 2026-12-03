# CS 13 — 編譯器在做什麼

> 電腦科學副線｜建議在 Day 07 之後｜約 55 分鐘

Day 01 學了兩個指令：`bun run` 執行程式，`bun check` 檢查型別。CS 05 說過，原始碼要先翻譯，CPU 才能執行。可是交給 `bun run` 的，其實只是一段文字。它怎麼知道 `1 + 2 * 3` 要先乘再加？`bun check` 又怎麼指出「第 5 行第 30 欄」有錯？這一課把翻譯的過程打開，一站一站看：先斷詞，再分析結構，最後檢查意思。學完之後，錯誤訊息不再是一串看不懂的英文：你會知道它是哪一站發現的、該從哪裡修。練習裡你會親手寫一個小計算機，走完同樣的幾站。

## 學習目標

完成這一課後，你能夠：

- 說出原始碼從文字到執行要經過哪幾站：tokenizer、parser、型別檢查、產生程式或直接執行。
- 把一行程式切成 token，並畫出 `1 + 2 * 3` 和 `(1 + 2) * 3` 的語法樹。
- 說出語法錯誤和型別錯誤各在哪一站被抓到，以及為什麼型別錯誤不會讓 `bun run` 停下來。
- 讀懂 `bun check` 的錯誤訊息：位置、錯誤代碼、誰是「給的」、誰是「要的」，並且知道先修第一個錯誤。
- 說出直譯器和編譯器的差別，並用遞迴在語法樹上算出答案。

## 觀念說明

### 1. 從文字到執行：讀懂一句話

你讀一句中文時，腦袋裡其實做了三件事：

1. **斷詞**：把一串字切成一個一個詞。
2. **分析句子結構**：哪個是主詞、哪個是動詞、哪個是受詞。
3. **檢查意思通不通**：文法對，意思不一定對。

| 句子           | 斷詞                 | 結構             | 意思             | 對應到程式 |
| -------------- | -------------------- | ---------------- | ---------------- | ---------- |
| 我喝了一杯茶   | 我／喝了／一杯／茶   | 主詞、動詞、受詞 | 通               | 沒有錯     |
| 了一杯我喝茶   | 了／一杯／我／喝／茶 | 湊不成句子       | 不用看了         | 語法錯誤   |
| 我喝了一張桌子 | 我／喝了／一張／桌子 | 主詞、動詞、受詞 | 不通：桌子不能喝 | 型別錯誤   |

電腦讀程式也是這三站，各有正式名稱：

- 斷詞的程式叫做 **tokenizer**（也叫 lexer），這一步叫做**詞法分析（lexical analysis）**。
- 分析結構的程式叫做 **parser**（語法分析器），這一步叫做**語法分析（parsing）**，結果是一棵**語法樹**。
- 檢查意思的這一步，在 TypeScript 裡主要是**型別檢查（type checking）**。

三站都過了，程式才算「讀懂」。接下來有兩條路：**編譯器**把樹翻譯成另一種程式（機器碼，或者像 TypeScript 變成 JavaScript）；**直譯器**直接照著樹做，算出結果。

> ▶ 插畫：[原始碼一站一站往下走：斷詞、分析結構、型別檢查，最後編譯或直譯](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/13-how-compilers-work/#story-cs13-pipeline)

```mermaid
flowchart TD
  A["原始碼<br/>一段文字"] -->|"tokenizer：斷詞"| B["一串 token"]
  B -->|"parser：分析結構"| C["語法樹"]
  C -->|"型別檢查：意思通不通"| D["檢查過的語法樹"]
  D -->|"編譯器：翻成另一種程式"| E["機器碼<br/>或 JavaScript"]
  D -->|"直譯器：直接照著樹做"| F["執行結果"]
```

- 每一站只做一件事，把結果交給下一站。哪一站發現問題，錯誤訊息就來自那一站。
- `bun check` 走完前三站就停下來，列出錯誤；`bun run` 跳過型別檢查。第 4 節會說明為什麼。

### 2. 斷詞：tokenizer

第一站把原始碼切成一個一個有意義的最小單位，每一個叫做一個 **token**（詞法單元）。每個 token 有兩樣東西：種類，和原本的文字。`const total = price * 2;` 切出來是：

| 順序 | 文字    | 種類               |
| ---- | ------- | ------------------ |
| 1    | `const` | 關鍵字             |
| 2    | `total` | 名稱（identifier） |
| 3    | `=`     | 符號               |
| 4    | `price` | 名稱               |
| 5    | `*`     | 運算子             |
| 6    | `2`     | 數字               |
| 7    | `;`     | 符號               |

中文斷詞要懂意思，程式的斷詞只靠幾條固定的規則：連在一起的字母是同一個名稱，連在一起的數字是同一個數字，`===` 是一個 token 而不是三個 `=`。

**空白和註解在這一站就丟掉了**。`const total=price*2; // double it` 切出來的 7 個 token 和上面一模一樣。所以 Day 07 的 `bun fmt` 可以放心調整空白、縮排和換行：切出來的 token 不變，程式的意思就不變。

tokenizer 遇到規則裡沒有的字元，就會報錯。Day 01 提醒過：開著注音打出全形的「；」，`bun check` 會回報 `Invalid character`。那就是 tokenizer 在說「這個字我不認得」。第 5 節會看到完整的訊息。練習 1 要你寫一個只認得整數、四則運算和括號的 tokenizer。

### 3. 分析結構：parser 與語法樹

「我喝了一杯茶」的結構是：主詞「我」、動詞「喝了」、受詞「一杯茶」，而受詞裡面又是「一杯」修飾「茶」。結構一層包一層，畫出來就是一棵倒過來的樹。

parser 照著語言的規則，把一串 token 組成這樣的樹，叫做**抽象語法樹（abstract syntax tree，AST）**，簡稱語法樹。`1 + 2 * 3` 的語法樹：

> ▶ 插畫：[parser 一步步組出 `1 + 2 * 3` 的語法樹，再由下往上算出 7](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/13-how-compilers-work/#story-cs13-syntax-tree)

```mermaid
flowchart TD
  P["+"] -->|"左邊"| A["1"]
  P -->|"右邊"| M["*"]
  M -->|"左邊"| B["2"]
  M -->|"右邊"| C["3"]
```

- 樹由**下往上**算：先算 `*` 那個節點，2 × 3 = 6；再算最上面的 `+`，1 + 6 = 7。
- 「先乘除後加減」就藏在樹的形狀裡：乘法長在下面，所以先算。

加上括號，`(1 + 2) * 3` 的樹變成：

> ▶ 插畫：[加上括號，`(1 + 2) * 3` 的加法長到下面，算出 9，括號不留在樹上](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/13-how-compilers-work/#story-cs13-syntax-tree-parens)

```mermaid
flowchart TD
  M["*"] -->|"左邊"| P["+"]
  M -->|"右邊"| C["3"]
  P -->|"左邊"| A["1"]
  P -->|"右邊"| B["2"]
```

- 這次加法在下面，先算 1 + 2 = 3，再算 3 × 3 = 9。
- 樹裡沒有括號。括號的工作是決定樹的形狀，形狀決定好就功成身退。「抽象」指的就是這件事：括號、空白、分號這些幫忙表達結構的符號，都不留在樹上。

parser 怎麼知道乘法要長在下面？靠一組**句型規則**。這一課的算式只有三條：

```text
算式（sum）     = 一個項，後面可以接任意次「+ 或 -，再一個項」
項（product）   = 一個因子，後面可以接任意次「* 或 /，再一個因子」
因子（atom）    = 一個數字，或是「(  一個算式  )」
```

算式由項組成，項由因子組成，所以乘除被包在加減的裡面，長在樹的下面。最後一條規則繞回了第一條：括號裡又是一個完整的算式，這就是 CS 08 的遞迴。把每一條規則寫成一個函式，函式互相呼叫，這種 parser 叫做**遞迴下降（recursive descent）**。練習 3 會寫出它。讀 `1 + 2 * 3` 的過程：

1. 算式先讀一個項，項先讀一個因子：`1`。下一個是 `+`，不是 `*` 或 `/`，所以這個項就是 `1`。
2. 算式看到 `+`，跳過它，再讀一個項。
3. 這個項讀到因子 `2`，看到 `*`，跳過它，再讀因子 `3`，組成 `2 * 3`。後面沒有 token 了，項結束。
4. 算式把 `1` 和 `2 * 3` 組成一個 `+` 節點。乘法在加法下面。

同一層的運算由左往右組：`8 - 3 - 2` 是 `(8 - 3) - 2`，等於 3；不是 `8 - (3 - 2)`，那會等於 7。

token 的排列不符合規則，就是**語法錯誤（syntax error）**。想自己試，在 `cs/13-how-compilers-work/` 裡新增 `try.ts`，打進課文裡的程式，再執行 `bun check cs/13-how-compilers-work/try.ts`；試完記得刪掉，否則整個專案的檢查會失敗。這一節和第 5 節的輸出都是這樣跑出來的。這次 `try.ts` 裡只有一行，少了右括號：`const total = (1 + 2 * 3;`。輸出：

```text
1 | const total = (1 + 2 * 3;
                            ^
error: TS1005: ')' expected.
    at cs/13-how-compilers-work/try.ts:1:25

note: Stopped before type checking 1 file. Fix the errors above to see the rest.
Found 1 error in 1 file, checked 0 files [23.94ms]
```

parser 讀到 `;` 時，規則說這裡應該是 `)`（`')' expected`）。倒數第二行說：因為有語法錯誤，`bun check` 停在型別檢查之前，修好上面的錯誤才看得到其餘的。最後一行的毫秒數每次都不太一樣。

### 4. 檢查意思：型別檢查

「我喝了一張桌子」文法完全正確，意思卻不通，因為「喝」要的是飲料。檢查程式的意思合不合理，叫做**語意分析（semantic analysis）**，例如用到的名稱有沒有宣告過、型別合不合；在 TypeScript 裡，最主要的就是型別檢查。型別檢查在語法樹上**由下往上**算出每個節點的型別，再看每個地方要的型別和拿到的型別合不合。看這段程式：

```ts
function addTax(price: number): number {
  return price * 1.05;
}

const label: string = addTax("100");
console.log(label);
```

最後一個宣告的樹由下往上檢查：

```text
③ 宣告 label：要 string，拿到 number             → 錯誤
       │
② 呼叫 addTax：參數 price 要 number，拿到 string → 錯誤
       │        不過 addTax 寫明回傳 number，這個呼叫的型別就是 number
① "100"：string
```

檢查器在第 ② 步發現錯誤後沒有停，它照著 `addTax` 寫明的回傳型別繼續往上算，所以第 ③ 步又找到一個。一行程式報兩個錯誤，第 5 節會看到實際的訊息。

**檢查完之後，型別就被拿掉了**。CS 05 說過，TypeScript 的型別只給檢查用。`bun run` 更直接：它讀懂程式之後，不做型別檢查，直接把型別拿掉，交給 JavaScript 引擎執行。這叫做**型別擦除（type erasure）**。Bun 有個指令能讓你看到拿掉之後的樣子：

```bash
bun build --no-bundle day-01-setup-variables-types/examples/03-basic-types.ts
```

輸出的前四行：

```text
const title = "買牛奶";
const estimatedMinutes = 15;
const done = false;
console.log(title, estimatedMinutes, done);
```

原本的 `const title: string = "買牛奶";` 少了 `: string`，註解也不見了。真正交給引擎執行的就是這段 JavaScript。所以 Day 01 的 `04-type-errors.ts` 明明有型別錯誤，`bun run` 還是照跑，印出 `three1`：型別錯了，Bun 根本不知道，因為它沒檢查。

語法錯誤就不一樣了。Bun 得先讀懂程式，才知道哪些部分是型別、要拿掉，所以連 `bun run` 也會停下來。拿第 3 節少了右括號的 `try.ts` 執行 `bun run`，會看到 `error: Expected ")" but found ";"`，同樣指著第 1 行第 25 欄。這則訊息來自 Bun 自己的 parser，所以沒有 `TS` 開頭的代碼。

> ▶ 插畫：[`bun check` 和 `bun run` 遇到語法錯誤、型別錯誤時各走哪條路](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/13-how-compilers-work/#story-cs13-check-vs-run)

```mermaid
flowchart TD
  S["try.ts<br/>一段文字"] -->|"兩個指令都先做"| P["斷詞、分析結構"]
  P -->|"有語法錯誤"| X["兩個指令都停下來<br/>回報語法錯誤"]
  P -->|"沒有語法錯誤：bun check"| C["型別檢查"]
  C -->|"列出型別錯誤"| R["結束，不執行"]
  P -->|"沒有語法錯誤：bun run"| T["拿掉型別<br/>不檢查"]
  T -->|"交給 JavaScriptCore"| E["執行程式"]
```

- 語法錯誤，兩個指令都會停；型別錯誤，只有 `bun check` 會發現。
- 所以 Day 01 說專業的做法是兩個都跑：先 `bun check`，通過了再 `bun run`。

### 5. 讀懂錯誤訊息

先看一個從 Day 01 就會遇到的錯：開著注音，在第 1 行的行尾打出全形的「；」。`bun check` 的輸出：

```text
1 | const price = 100；
                     ^
error: TS1127: Invalid character.
    at cs/13-how-compilers-work/try.ts:1:18

1 | const price = 100；
2 | console.log(price);
           ^
error: TS1005: ',' expected.
    at cs/13-how-compilers-work/try.ts:2:8

1 | const price = 100；
2 | console.log(price);
               ^
error: TS1005: ',' expected.
    at cs/13-how-compilers-work/try.ts:2:12

note: Stopped before type checking 1 file. Fix the errors above to see the rest.
Found 3 errors in 1 file, checked 0 files [19.00ms]
```

每一則錯誤都是同樣的三段：

1. **程式碼片段**：出錯的那一行和它前面幾行，`^` 指著出錯的位置。
2. **`error:` 那一行**：錯誤代碼（`TS1127`）和訊息（`Invalid character.`，字元無效）。錯誤代碼可以直接拿去網路上搜尋。
3. **`at` 那一行**：`檔案:行:欄`。`try.ts:1:18` 是第 1 行第 18 欄，行和欄都從 1 數起。在 VS Code 的終端機裡，按住 <kbd>⌘</kbd> 點這個位置，會直接跳到那裡。

三則錯誤，真正的問題只有第一則：tokenizer 不認得「；」。後面兩則在第 2 行，那一行明明沒寫錯，是 parser 被前面的怪字元弄亂了，才跟著報錯。把「；」改成半形的 `;`，三則一起消失。這是讀錯誤訊息最重要的習慣：**先修第一個錯誤**，修完再跑一次，後面的錯誤常常是被它連累的。

錯誤代碼的開頭也透露它來自哪一站。TypeScript 大致上把 `TS1` 開頭的四位數代碼（`TS1005`、`TS1127`）留給斷詞與語法錯誤，其他的大多是型別檢查找到的，例如 `TS2322`，以及 Day 07 strict 選項擋下的 `TS7006`、`TS18048`。

接著看第 4 節那段 `addTax` 的程式，它的 `bun check` 輸出：

```text
3 | }
4 | 
5 | const label: string = addTax("100");
          ^
error: TS2322: Type 'number' is not assignable to type 'string'.
    at cs/13-how-compilers-work/try.ts:5:7

3 | }
4 | 
5 | const label: string = addTax("100");
                                 ^
error: TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
    at cs/13-how-compilers-work/try.ts:5:30

Found 2 errors in 1 file, checked 1 file [19.52ms]
```

錯誤依位置排列，第 7 欄的 `label` 在前，第 30 欄的 `"100"` 在後。型別錯誤的訊息幾乎都是「給的放不進要的」這個句型，拆開第二則來讀：

- `Argument of type 'string'`：你**給的**是 `string`。argument 指呼叫函式時實際放進括號的值，這裡是 `"100"`。
- `is not assignable to`：放不進。
- `parameter of type 'number'`：參數**要的**是 `number`。parameter 就是 Day 03 學的參數，這裡是 `price`。

第一則也一樣：`Type 'number'` 是給的（`addTax` 回傳的數字），`type 'string'` 是要的（`label` 標註的型別）。這兩則彼此獨立，要各修一次：傳數字 `100` 進去，再把 `label` 的型別改成 `number`。

### 6. 直譯器與編譯器

手上有一棵檢查過的語法樹之後，有兩種做法：

- **直接在樹上算出答案**：從最下面的節點開始，一層一層往上算。這就是直譯器，而且是最直接的一種，叫做走訪語法樹的直譯器（tree-walking interpreter）。練習 2 的 `evaluate` 就是一個。
- **把樹翻譯成另一種程式**：不算答案，只產生指令，之後再執行。這就是編譯器。

舉個小例子。把 `1 + 2 * 3` 的樹，依照「先寫左邊、再寫右邊、最後寫自己」的順序寫出來：

```text
1 2 3 * +
```

這正是 CS 11 的後序運算式，用一個堆疊就能算出 7。也就是說，CS 11 的 `evaluatePostfix` 是一台只認得這種指令的小機器，而「把樹寫成後序」就是一個迷你編譯器。翻譯一次之後，要執行幾次都不用再讀原始碼、再建一次樹，這就是 CS 05 說的「編譯過的程式跑得快」。

那 Bun 用的 JavaScriptCore 引擎是哪一種？兩種都是。Bun 把型別拿掉之後，交給引擎的是 JavaScript 文字；引擎自己再斷詞、分析結構一次，接著把語法樹翻成**位元組碼（bytecode）**：給直譯器讀的簡化指令，比原始碼好處理，又不綁定任何一種 CPU。引擎先直譯位元組碼，開始得快；常跑的程式再即時編譯成機器碼，也就是 CS 05 的即時編譯（JIT），跑得快。直譯器開始得快，編譯器跑得快，現代的 JavaScript 引擎兩種都用。

## 這門課裡哪裡出現過

- **Day 01 步驟 4 的 `04-type-errors.ts`**：`bun run` 照跑、`bun check` 回報 `TS2322`。第 4 節說明原因：執行前型別就被拿掉了。
- **Day 01 常見錯誤裡的 `TS1127: Invalid character.`**：全形符號，tokenizer 不認得。
- **Day 07 的 strict 選項**（`examples/01-strict-options.ts`）：`TS7006`、`TS18048` 這些，都是型別檢查這一站多加的規則。Day 07 也說過，`readonly` 是 `bun check` 在把關，`bun run` 不管，原因同樣是型別擦除。
- **CS 05 的編譯、直譯與即時編譯**：第 6 節打開來看。
- **CS 08 的遞迴**：練習 2 的 `evaluate` 和練習 3 的遞迴下降 parser 都是遞迴。
- **CS 11 的後序運算式**：第 6 節把語法樹寫成後序，就是一個迷你編譯器。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/13
```

| 練習                                               | 內容                                     | 類型 |
| -------------------------------------------------- | ---------------------------------------- | ---- |
| [`01-tokenize.ts`](exercises/01-tokenize.ts)       | 判斷數字字元；把算式切成 token；數 token | 必修 |
| [`02-syntax-tree.ts`](exercises/02-syntax-tree.ts) | 在語法樹上算答案、數節點、寫回文字       | 必修 |
| [`03-calculator.ts`](exercises/03-calculator.ts)   | 用遞迴下降寫 parser，接成完整的計算機    | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-tokenize.ts`（必修）

寫一個只認得整數、四則運算和括號的 tokenizer。檔案已經寫好 `Token` 型別：`kind` 是 `"number"`（數字）、`"operator"`（運算子）或 `"paren"`（括號），`text` 是原本的文字。`source[i]` 讀出字串第 `i` 個位置的字元，用法和陣列的索引一樣：`"12+3"[2]` 是 `"+"`。它的型別會多一個 `undefined`：先存進變數，再用 `if`（或寫在 `while` 的條件裡）檢查這個變數，才能使用。

- **`isDigit(char)`**：`char` 剛好是一個 `"0"` 到 `"9"` 的字元時回傳 `true`。空字串、超過一個字元、全形的「５」都回傳 `false`。一種做法：先確認 `char.length` 是 1，再用 Day 05 的 `indexOf` 在 `"0123456789"` 裡找它（找不到是 `-1`）。
- **`tokenize(source)`**：從左到右把 `source` 切成 token。空白 `" "` 略過，不變成 token；連續的一個或多個數字變成一個 `"number"` token，`"12"` 是一個 token 而不是兩個（只支援整數，`.` 不行）；`+`、`-`、`*`、`/` 各自變成一個 `"operator"` token；`(`、`)` 各自變成一個 `"paren"` token；其他字元丟出 `Error`，訊息是 `第 N 欄：無法辨識的字元「x」`，x 是那個字元，N 是它的欄，和 `bun check` 訊息裡的欄一樣從 1 數起（欄 = 索引 + 1）。`tokenize` 不檢查 token 的順序：`"1 2 +"` 在這裡沒問題。空字串或只有空白時回傳 `[]`。
- **`countTokens(source, kind)`**：用 `tokenize`，回傳 `source` 裡種類是 `kind` 的 token 有幾個。`tokenize` 丟出錯誤時，`countTokens` 丟出同一個錯誤。

### 練習 2：`02-syntax-tree.ts`（必修）

在語法樹上走一遍。樹裡每個節點都用同一種物件型別 `SyntaxNode`：數字節點的 `kind` 是 `"number"`，數字放在 `value`，沒有 `left`、`right`；運算節點的 `kind` 是 `"+"`、`"-"`、`"*"` 或 `"/"`，`value` 是 `0`，它要計算的兩棵小樹放在 `left` 和 `right`。`left`、`right` 是選用屬性，型別包含 `undefined`：使用之前先用 `if (node.left !== undefined)` 檢查。運算節點少了 `left` 或 `right` 就是壞掉的樹：`evaluate` 和 `toText` 遇到它要丟出 `Error`，訊息是 `語法樹不完整`。

- **`evaluate(node)`**：算出這棵樹代表的答案。用遞迴（CS 08）：數字節點的答案就是它的 `value`（基底情況）；運算節點先呼叫 `evaluate` 算出 `left` 和 `right`，再把自己的運算套在兩個答案上。挑運算子時用 `switch (node.kind)`，每種運算子一個 `case`，在 `case` 裡直接 `return` 答案（`return` 也會離開 `switch`，所以不用寫 `break`；Day 05 `examples/03-todo-store.ts` 的 `priorityLabel` 就是這樣寫的）。寫成四個 `if`、最後沒有 `return`，會得到 `TS2366`，因為 TypeScript 看不出一連串的 `if` 已經涵蓋每一種運算子。`/` 就是 JavaScript 的除法，`7 / 2` 是 `3.5`。測試會檢查 `evaluate` 有呼叫自己。
- **`countNodes(node)`**：樹裡有幾個節點，包括這個節點、`left` 底下的所有節點和 `right` 底下的所有節點。少了 `left` 或 `right` 時，只數存在的節點（`countNodes` 不丟出錯誤）。
- **`toText(node)`**：把樹寫回文字。數字節點就是它的數字；運算節點是 `(`、left 的文字、空白、運算子、空白、right 的文字、`)` 依序接起來，所以每個運算都有自己的一對括號，例如 `(1 + (2 * 3))`。

### 練習 3：`03-calculator.ts`（加練）

用第 3 節的三條句型規則寫出 parser，再把三站接成計算機。這個檔案會用到練習 1 的 `tokenize` 和練習 2 的 `evaluate`，先完成它們。`parse` 開頭的函式的測試自己準備 token，不需要練習 1、2；只有 `calculate` 的測試要等練習 1、2 完成才會通過。檔案已經寫好游標 `Cursor`：`position` 是下一個要讀的 token 的索引。`peek(cursor)` 看下一個 token，不移動游標；`next(cursor)` 拿出下一個 token，並把游標往後移一格；沒有 token 了，兩個都回傳 `undefined`（`next` 也不移動）。每個 parse 函式從游標讀 token、把游標移過它讀掉的部分，回傳那一段的語法樹。運算節點是 `{ kind: 運算子, value: 0, left, right }`，數字節點是 `{ kind: "number", value: 數字 }`。語法錯誤丟出 `Error`，訊息是下面四種之一：`語法錯誤：算式不完整`（`parseAtom` 已經沒有 token 可讀）、`語法錯誤：不應該出現「x」`（`parseAtom` 讀到的 token x 是運算子或 `)`）、`語法錯誤：缺少「)」`（讀完 `(` 和一個算式之後，下一個 token 不是 `)`）、`語法錯誤：多出了「x」`（`parse` 讀完一個算式，卻還剩下 token x）。

- **`parseSum(cursor)`**：算式。先用 `parseProduct` 讀一個項。接著只要下一個 token（用 `peek` 看）是 `+` 或 `-`：用 `next` 跳過它，再讀一個項，做出一個運算節點，`left` 是到目前為止讀到的整棵樹，`right` 是新讀的項。這樣 `8 - 3 - 2` 會變成 `(8 - 3) - 2`。下一個 token 是別的或沒有了，就停下來回傳這棵樹；那個 token 不讀，留給呼叫你的函式。在同一個條件裡檢查 `peek` 到的 token 不是 `undefined`、而且它的 `text` 是 `"+"` 或 `"-"`，TypeScript 才會讓這個 `text` 當成節點的 `kind`。
- **`parseProduct(cursor)`**：項。和 `parseSum` 一樣，只是把 `parseProduct` 換成 `parseAtom`，把 `+`、`-` 換成 `*`、`/`。
- **`parseAtom(cursor)`**：因子。用 `next` 讀一個 token。沒有 token，丟出 `語法錯誤：算式不完整`；是 `"number"` token，回傳數字節點，`Number(text)` 會把文字轉成數字；是 `(`，用 `parseSum` 讀一個算式，再讀一個 token，它不是 `)`（或沒有 token）就丟出 `語法錯誤：缺少「)」`，否則回傳算式的樹，括號只改變樹的形狀，不會變成節點；其他的（運算子或 `)`），丟出 `語法錯誤：不應該出現「x」`，x 是那個 token 的文字。
- **`parse(tokens)`**：在位置 0 做一個游標，讀一個算式。還有 token 剩下，就丟出 `語法錯誤：多出了「x」`，x 是那個 token 的文字。回傳樹。空的 token 陣列會丟出 `語法錯誤：算式不完整`（來自 `parseAtom`）。不改動傳進來的 token 陣列。
- **`calculate(source)`**：完整的流水線：依序做 `tokenize`、`parse`、`evaluate`。任何一步的錯誤都原封不動丟出來。

### 延伸挑戰（加練）

1. 寫一個 `toPostfix(node)`，依第 6 節「先寫左邊、再寫右邊、最後寫自己」的順序，把語法樹寫成後序運算式，數字和運算子之間用一個空白隔開。把結果交給 CS 11 的 `evaluatePostfix`，答案和 `evaluate` 一樣嗎？你剛寫了一個迷你編譯器。
2. 讓計算機支援負號，例如 `-3 + 5` 和 `-(2 + 1)`。提示：負號出現在「因子」開頭的地方，可以把 `-x` 當成 `0 - x`。
3. 加上次方 `^`，而且 `2 ^ 3 ^ 2` 要是 `2 ^ (3 ^ 2)`（由右往左組）。新規則要放在哪兩條規則之間？迴圈和遞迴，哪一種寫法會讓它由右往左組？

## 面試會怎麼問

**問：編譯器從原始碼到可以執行，大概經過哪幾個階段？**

回答重點：詞法分析（tokenizer 把文字切成 token）、語法分析（parser 照文法建出 AST）、語意分析（型別檢查等）、產生程式碼（機器碼或位元組碼）。語法錯誤在第二步就被擋下，型別錯誤在第三步。

**問：什麼是抽象語法樹（AST）？運算的優先順序怎麼表現在樹上？**

回答重點：把程式的結構表示成一棵樹，每個節點是一個運算或一個值；括號、空白這些只用來表達結構的符號不留在樹上。優先順序高的運算長在樹的下面，所以先算；括號用來改變樹的形狀。編譯器、排版工具、lint 工具都先把程式讀成樹再處理。

**問：TypeScript 有型別錯誤，為什麼程式還是跑得起來？**

回答重點：型別檢查和執行是分開的兩件事。`bun check`（或 TypeScript 官方的 `tsc`）只負責檢查；執行時 Bun 直接把型別拿掉（型別擦除），不檢查就交給 JavaScript 引擎。所以專案要另外安排型別檢查，例如每次推上 GitHub 時自動跑一次。語法錯誤則不同，程式根本讀不懂，連執行都不會開始。

## 到了 Rust

Rust 的編譯器叫 `rustc`，同樣走斷詞、分析結構、檢查這幾站，但它在執行之前就把整份程式編譯成機器碼。型別錯誤會讓編譯失敗，產生不出機器碼檔案，程式根本跑不起來；不像 `bun run`，型別錯了照跑。下面是把文字 `"100"` 放進一個整數變數時，`rustc` 的錯誤訊息。裡面的程式是 Rust 的寫法，Rust 課會再教；細節可能隨版本略有不同：

```text
error[E0308]: mismatched types
 --> src/main.rs:2:22
  |
2 |     let total: i32 = "100";
  |                ---   ^^^^^ expected `i32`, found `&str`
  |                |
  |                expected due to this
```

- `error[E0308]`：錯誤代碼，相當於 TypeScript 的 `TS2322`；`mismatched types` 是「型別不符」。
- `-->` 後面是 `檔案:行:欄`，和 `bun check` 的 `at` 一樣。
- 底下用兩種線標出兩個地方：`---` 標的是「要的」（`i32`，Rust 的一種整數型別），`^^^^^` 標的是「給的」（`&str`，Rust 的一種文字型別）。讀法和第 5 節一樣。
- 看不懂時，執行 `rustc --explain E0308`，會印出這個錯誤的長篇說明和範例。

## 學術背景

1951 到 1952 年，Grace Hopper 為 UNIVAC I 電腦寫了 A-0 系統，當時就把它叫做 compiler（編譯器），不過它做的事比今天的編譯器簡單，比較接近把現成的程式片段組裝起來。讓人相信「機器翻出來的程式也能跑得快」的，是 IBM 的 John Backus 帶領的團隊：他們在 1957 年 4 月交出第一個 FORTRAN 編譯器，產生的機器碼幾乎和人手寫的一樣快。1960 年的 ALGOL 60 報告，用 Backus 前一年提出的寫法描述整個語言的語法。這套寫法後來叫做 BNF（Backus–Naur form），名字裡的 Naur 是那份報告的編輯 Peter Naur。第 3 節的三條句型規則，就是 BNF 想表達的東西。

## 選讀

- Robert Nystrom，《Crafting Interpreters》第 4–7 章（英文，可免費線上閱讀）：Scanning、Representing Code、Parsing Expressions、Evaluating Expressions，正好是這一課的斷詞、語法樹、parser、直譯器四站，用一步一步的程式帶你做出完整的直譯器。
- TypeScript AST Viewer（英文工具，ts-ast-viewer.com）：貼上一段 TypeScript，看 TypeScript 真正建出來的語法樹。試試 `const total = price * 2;`，找找第 2 節的 token 在樹上哪裡。

## 自我檢查清單

- [ ] 能用「讀懂一句話」的比喻，說出 tokenizer、parser、型別檢查各做什麼。
- [ ] 能把 `const total = price * 2;` 切成 token，並說出空白和註解在哪一站被丟掉。
- [ ] 能畫出 `1 + 2 * 3` 和 `(1 + 2) * 3` 的語法樹，說出括號為什麼不在樹上。
- [ ] 能說出語法錯誤會讓 `bun run` 停下來、型別錯誤不會的原因。
- [ ] 能從 `bun check` 的錯誤訊息讀出檔案、行、欄、錯誤代碼，以及誰是給的、誰是要的。
- [ ] 能說出走訪語法樹的直譯器和編譯器差在哪裡，以及 JavaScriptCore 怎麼兩種都用。
- [ ] `bun test cs/13` 全部通過。

## 下一課

[Day 08 — 物件導向（一）：類別與封裝](../../day-08-oop-classes/README.md)：副線的下一課 CS 14 型別系統的原理建議在 Day 09 之後讀，所以先回到主線。Day 08 會比較 `#` 和 `private` 兩種私有成員：`private` 屬於型別，會在第 4 節說的型別擦除那一步一起消失，`#` 則是 JavaScript 本身的功能，執行時仍然有效。
