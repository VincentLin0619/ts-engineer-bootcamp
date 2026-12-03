# CS 14 — 型別系統的原理

> 電腦科學副線｜建議在 Day 09 之後｜約 50 分鐘

從 Day 01 起，你每天都在寫型別，`bun check` 也擋下過很多錯誤。但它依什麼規則判斷「放得進去」？為什麼 `"high"` 放得進 `string`，反過來卻不行？類別一定要寫 `implements` 才能當成介面用嗎？這一課把型別看成一份**名單**，用名單的包含關係講清楚這些規則，再看 TypeScript 的檢查有哪些漏洞，以及外面來的資料為什麼要在執行時再檢查一次。面試很愛問結構型別、`any` 與 `unknown`；Rust 的型別系統也建立在同一套想法上。

## 學習目標

完成這一課後，你能夠：

- 用「報名名單」的比喻說出型別是什麼，並判斷一個型別能不能放進另一個型別。
- 說出靜態與動態、強型別與弱型別的差別，並用 `typeof` 看出值在執行時的型別標籤。
- 說出 `const`、`let` 與 `as const` 推論出的型別有什麼不同。
- 說出結構型別與名目型別的差別，以及 TypeScript 屬於哪一種。
- 舉出 TypeScript 型別檢查的漏洞，並在執行時檢查外面來的資料。

## 觀念說明

### 1. 型別就是一份名單

社區辦活動，門口的工作人員手上有一份報名名單，名單上的人才能進場。型別就是這樣一份名單：它列出**哪些值可以進來**。以 Day 02 的 `type Priority = "low" | "medium" | "high"` 為例：

| 型別       | 名單上有誰                    | 幾個值 |
| ---------- | ----------------------------- | ------ |
| `"high"`   | 只有 `"high"` 這一段文字      | 1      |
| `boolean`  | `true`、`false`               | 2      |
| `Priority` | `"low"`、`"medium"`、`"high"` | 3      |
| `string`   | 每一段文字                    | 無限多 |
| `unknown`  | 所有的值                      | 全部   |
| `never`    | 沒有任何值，是一份空名單      | 0      |

Day 02 的 union 就是把幾份名單**合併**，數學上叫做**聯集（union）**；只留兩份名單都有的人，叫做**交集（intersection）**。`"low" | "medium"` 和 `"medium" | "high"` 的交集只有 `"medium"`；`"low"` 和 `"high"` 沒有共同的值，交集是空名單 `never`。

最重要的規則是：**名單 A 上的每個值都在名單 B 上，A 型別的值就能放進需要 B 型別的地方。** 這叫做**可指派（assignable）**。`Priority` 的三個值都是文字，所以放得進 `string`；`string` 裡有 `"urgent"` 這種不在 `Priority` 名單上的值，所以反過來不行：

```ts
type Priority = "low" | "medium" | "high";

const high: Priority = "high";
const anyText: string = high; // OK: every Priority is a string

const text: string = "urgent";
const level: Priority = text; // error: not every string is a Priority
```

`bun check` 在終端機裡印出（節錄）：

```text
6 | const text: string = "urgent";
7 | const level: Priority = text; // error: not every string is a Priority
          ^
error: TS2322: Type 'string' is not assignable to type 'Priority'.
```

這張圖用一層包一層的框表示包含關係，內圈的值一定也在外圈裡：

> ▶ 插畫：[型別是一層包一層的名單：`"high"` 往外都放得進去，往內會被擋下](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/14-type-systems/#story-cs14-type-sets)

```mermaid
flowchart TB
  subgraph all["unknown：所有的值"]
    subgraph str["string：所有的文字"]
      subgraph pri["Priority：只有三個值"]
        h(["&quot;high&quot;"]) ~~~ m(["&quot;medium&quot;"]) ~~~ l(["&quot;low&quot;"])
      end
      milk(["&quot;買牛奶&quot;"])
    end
    subgraph num["number"]
      n(["42"])
    end
    subgraph boo["boolean：只有兩個值"]
      t(["true"]) ~~~ f(["false"])
    end
  end
```

重點：

- `"high"` → `Priority` → `string` → `unknown`，往外一路都放得進去，往內都會被擋下。
- `unknown` 什麼值都放得進去，所以拿到 `unknown` 時你什麼都不能假設（Day 07）。
- `never` 是空名單，畫不出來。它放得進任何型別：名單上一個值都沒有，就不會有值違反規則。

### 2. 什麼時候檢查：靜態與動態

CS 05 說過，**靜態型別**在執行之前檢查整份程式，**動態型別**跑到那一行才檢查。TypeScript 是靜態的，但 `bun run` 執行的是拿掉型別之後的 JavaScript，而 JavaScript 是動態的。那執行時，它怎麼知道一個值是什麼？

答案是：每個值在執行時都**別著一張名牌**，寫著它是哪一種值，這叫做**型別標籤（type tag）**。Day 01 學過的 `typeof` 就是去讀這張名牌：

```ts
console.log(typeof 42); // number
console.log(typeof "買牛奶"); // string
console.log(typeof true); // boolean
console.log(typeof undefined); // undefined
console.log(typeof { title: "買牛奶" }); // object
console.log(typeof ["a", "b"]); // object
console.log(typeof null); // object
console.log(typeof (() => 1)); // function
```

陣列的名牌寫的也是 `object`；`null` 明明是「空」，名牌卻寫著 `object`。這是 JavaScript 第一版留下的錯誤，後來因為太多程式依賴這個結果，一直改不掉。所以檢查 `null` 要寫 `value === null`，檢查陣列要用第 7 節的 `Array.isArray`。

動態型別的語言遇到型別不合的運算，有兩種選擇：報錯，或**自己偷偷把值換成別的型別再算**，後者叫做**隱含轉型（implicit coercion）**。下面是 JavaScript 直接執行的結果（換成 TypeScript，第一行和第三行會被 `bun check` 擋下）：

```js
console.log("5" * 2); // 10: the text "5" is turned into a number
console.log("5" + 2); // 52: the number 2 is turned into text
console.log("abc" * 2); // NaN: "abc" cannot become a number (CS 05)
```

會這樣自作主張的語言常被叫做**弱型別（weak typing）**；不轉、直接報錯的叫做**強型別（strong typing）**。例如 Python 也是動態型別，但 `"5" + 2` 會直接報錯。強弱沒有公認的嚴格定義，比較像程度的差別，而且和「什麼時候檢查」是兩件事：

| 語言       | 什麼時候檢查      | 會不會偷偷轉型                                 |
| ---------- | ----------------- | ---------------------------------------------- |
| JavaScript | 動態：跑到那一行  | 常常會                                         |
| Python     | 動態：跑到那一行  | 很少，`"5" + 2` 直接報錯                       |
| TypeScript | 靜態：`bun check` | 大多擋下；但 `"5" + 2` 允許，結果是文字 `"52"` |
| Rust       | 靜態：編譯時      | 不會，連兩種大小不同的整數相加都要明寫轉換     |

### 3. 型別推論：TypeScript 怎麼猜

沒寫型別標註時，TypeScript 會從值判斷型別，這叫做**型別推論（type inference）**（Day 01）。它猜的時候會想：**這個變數之後還可能放什麼？** Day 02 步驟 2 看過：`const fixedSize = "S"` 推論出 `"S"`，`let anyText = "S"` 推論出 `string`。`let` 之後可能放別的文字，所以名單被放大，這叫做**型別放寬（widening）**。物件也一樣：

```ts
const todo = { title: "買牛奶", priority: "high" };
// type: { title: string; priority: string }, properties can change

const frozen = { title: "買牛奶", priority: "high" } as const;
// type: { readonly title: "買牛奶"; readonly priority: "high" }
```

物件的屬性就算用 `const` 宣告也改得動，所以 `todo.priority` 被放寬成 `string`；Day 07 的 `as const` 是告訴 TypeScript「這份資料不會變，請用最小的名單」。把 `todo.priority` 交給只收 `Priority` 的 `setPriority(priority: Priority)` 會被擋下，`frozen.priority` 則會通過：

```text
error: TS2345: Argument of type 'string' is not assignable to parameter of type 'Priority'.
```

函式沒寫回傳型別時，TypeScript 從 `return` 的值推論，但 Day 07 的規範是匯出的函式仍然要寫出來。在 VS Code 裡把滑鼠移到名稱上，就看得到推論出來的型別。

### 4. 子型別：小名單放得進大名單

名單 A 整份都包含在名單 B 裡，就說 A 是 B 的**子型別（subtype）**，B 是 A 的**父型別（supertype）**。`"high"` 是 `Priority` 的子型別，`Priority` 是 `string` 的子型別；每個型別都是 `unknown` 的子型別，`never` 是每個型別的子型別。子型別的值永遠放得進父型別的地方。

物件型別有一點違反直覺：**屬性越多，名單越小。** 想像兩場活動的報名資格：「要有學生證」和「要有學生證，而且住在台北」。第二場條件比較多，符合的人比較少，而且每一個都符合第一場的條件。所以 `{ name: string; city: string }` 是 `{ name: string }` 的子型別：

```ts
type Person = { name: string };

function greet(person: Person): string {
  return `你好，${person.name}`;
}

const amy = { name: "小美", city: "台北" };
console.log(greet(amy)); // 你好，小美: amy has a name, and a city as well
```

例外：物件直接寫在呼叫裡，例如 `greet({ name: "阿明", city: "台中" })`，`bun check` 會擋下多出來的 `city`（`TS2353: Object literal may only specify known properties`），因為直接寫出來卻用不到，多半是打錯字。

你其實已經用過子型別。Day 09 的 `EasyCardPayment` 比 `PaymentMethod` 合約多了 `#balance` 和 `topUp()`，是 `PaymentMethod` 的子型別，所以 `const method: PaymentMethod = card` 會通過。Day 04 的 `Todo[]` 可以傳給 `readonly Todo[]`、反過來不行，也是同一個道理：一般陣列有唯讀陣列的所有方法，還多了 `push` 這些會改動陣列的方法。

### 5. 結構型別與名目型別

TypeScript 判斷放不放得進去時，**只看形狀，不看名字**：合約要的屬性和方法都有、型別也對，就通過。這叫做**結構型別（structural typing）**。所以沒寫 `implements` 的類別，只要形狀對，照樣能當成 Day 09 的介面用：

```ts
interface PaymentMethod {
  readonly name: string;
  pay(amount: number): string;
}

// No `implements`, but the shape matches the contract.
class LinePayment {
  readonly name = "LINE Pay";

  pay(amount: number): string {
    return `LINE Pay 付款 ${amount} 元`;
  }
}

function checkout(method: PaymentMethod, amount: number): string {
  return method.pay(amount);
}

console.log(checkout(new LinePayment(), 100)); // LINE Pay 付款 100 元
```

「走起來像鴨子、叫起來像鴨子，那它就是鴨子。」動態型別的語言在執行時這樣判斷，叫做**鴨子型別（duck typing）**；結構型別是在執行前用同樣的想法檢查。

另一派是**名目型別（nominal typing）**：看名字，不看形狀。Java、Rust 都是這一派，型別要明寫「我遵守這份合約」（Java 寫 `implements`，Rust 寫 `impl`）才算數；兩個型別欄位一模一樣，名字不同就是不同的型別。這張圖比較兩派怎麼檢查同一個呼叫：

> ▶ 插畫：[同一個 `checkout` 呼叫，結構型別看形狀、名目型別看名字](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/14-type-systems/#story-cs14-structural-vs-nominal)

```mermaid
flowchart TD
  A["把一個值交給<br/>checkout(method: PaymentMethod)"] -->|"TypeScript：結構型別"| B{"有 name 和 pay<br/>型別也對嗎？"}
  B -->|"有"| C["通過<br/>不管它叫什麼名字"]
  B -->|"缺了 pay"| D["擋下：TS2741<br/>Property 'pay' is missing"]
  A -->|"Java、Rust：名目型別"| E{"它的類別有明寫<br/>遵守 PaymentMethod 嗎？"}
  E -->|"有寫"| F["通過"]
  E -->|"沒寫，形狀一樣也不行"| G["擋下"]
```

重點：

- 結構型別方便：別人寫的物件只要形狀對就能直接用，不必回頭改它的類別。
- 壞處是「形狀碰巧一樣」也會通過。`type Price = { amount: number }`（元）和 `type Weight = { amount: number }`（公克）意思完全不同，把 500 公克的麵粉交給只收 `Price` 的 `formatPrice`，`bun check` 不會報錯，印出 `500 元`。名目型別的語言會擋下這一行。
- 那 TypeScript 裡寫 `implements` 有什麼用？它讓檢查發生在**類別定義的地方**。Day 09 的 `BrokenPayment` 少了 `pay()`，錯誤 `TS2420` 直接標在類別上；沒寫的話，要等到某處把它傳給 `checkout` 才報錯，離真正寫錯的地方很遠。

### 6. TypeScript 型別檢查的漏洞

一個型別系統如果保證「通過檢查的程式，執行時一定不會出現型別錯誤」，就說它是**健全的（sound）**。TypeScript 刻意不追求健全：官方的設計目標文件把「健全的型別系統」列為**不做的事**，改在正確與方便之間取得平衡。下面四個地方，`bun check` 會放行，程式卻可能在執行時當掉。

**漏洞一：`any`。** Day 07 看過：`any` 關掉這個值的所有檢查，從它讀出來的東西也是 `any`，一路擴散。這門課用 Biome 擋下它。

**漏洞二：`as`。** `as` 是對 TypeScript 說「相信我」，它就真的相信，不做任何檢查：

```ts
type Todo = { title: string; done: boolean };

const fromOutside: unknown = { name: "買牛奶" }; // pretend it came from a file
const todo = fromOutside as Todo; // a claim, not a check
console.log(todo.title.length);
```

`bun check` 沒有任何錯誤，執行卻當掉了，因為那個物件根本沒有 `title`（輸出節錄）：

```text
TypeError: undefined is not an object (evaluating 'todo.title.length')
```

**漏洞三：陣列的共變。** 每隻狗都是動物，所以 TypeScript 允許把 `Dog[]` 當成 `Animal[]` 用。「子型別的陣列也是父型別陣列的子型別」，這個規則叫做**共變（covariance）**。從陣列**讀**東西沒問題，讀出來的確實都是動物。問題出在**寫**：

```ts
type Animal = { name: string };
type Dog = { name: string; bark(): string };

const dogs: Dog[] = [{ name: "小黑", bark: () => "汪！" }];
const animals: Animal[] = dogs; // allowed: every Dog is an Animal
animals.push({ name: "咪咪" }); // allowed: 咪咪 is an Animal (a cat)

for (const dog of dogs) {
  console.log(`${dog.name}：${dog.bark()}`);
}
```

輸出（節錄）：

```text
小黑：汪！
TypeError: dog.bark is not a function. (In 'dog.bark()', 'dog.bark' is undefined)
```

Day 04 說過，陣列指派時只複製參考：`animals` 和 `dogs` 是同一個陣列，放進 `animals` 的貓其實放進了 `dogs`，而貓不會叫。把 `animals` 寫成 `readonly Animal[]` 就安全了，唯讀陣列不能 `push`（`TS2339: Property 'push' does not exist on type 'readonly Animal[]'`）。

**漏洞四：型別在執行時被擦掉。** CS 13 第 4 節看過型別擦除：`bun run` 執行前會把型別全部拿掉，所以執行時沒辦法問「這個值是不是 `Priority`」，寫成 `value instanceof Priority` 也會被 `bun check` 擋下（`TS2693`，和 Day 09 常見錯誤表裡介面的那一則一樣）。

型別只保護得了**你自己寫的程式**。檔案的內容、使用者填的表單、網路送來的資料，`bun check` 看不到，執行時也沒有型別把關。Day 06 的 `catch (error)` 拿到 `unknown` 也是同一個原因：`throw` 可以丟出任何值，TypeScript 無從得知。

### 7. 在執行時檢查外面來的資料

既然型別到不了執行時，外面來的資料就要在進門時用**會執行的程式**檢查一次，通過了才相信它的型別：

> ▶ 插畫：[外面來的資料先當成 `unknown`，執行時檢查過才當成 `Todo` 使用](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/14-type-systems/#story-cs14-check-outside-data)

```mermaid
flowchart TD
  A["外面來的資料<br/>檔案、表單、網路"] -->|"bun check 看不到內容"| B["型別先當成 unknown"]
  B -->|"執行時檢查"| C{"typeof、Array.isArray<br/>每個欄位都對嗎？"}
  C -->|"都對"| D["當成 Todo 使用<br/>從這裡開始型別可以相信"]
  C -->|"有一個不對"| E["拒絕：丟出錯誤<br/>不讓它流進程式裡"]
```

檢查的工具有三個：第 2 節的 `typeof`；`value === null`，因為 `typeof null` 是 `"object"`；以及 `Array.isArray(value)`，只有陣列才回傳 `true`，例如 `Array.isArray(["買牛奶"])` 是 `true`，`Array.isArray({ title: "買牛奶" })` 是 `false`。

屬性的名字放在變數裡時，怎麼讀？Day 07 的 `PRIORITY_LABELS[priority]` 用過 `物件[名字]` 這種寫法。但對一個只知道「是物件」的值這樣寫，`bun check` 會回報 `TS7053`，第二行說 `No index signature with a parameter of type 'string' was found on type '{}'.`：缺了 **index signature**。它是一種描述「屬性名稱是任何文字」的物件型別寫法：

```text
{ [key: string]: unknown }
   │    │         │
   │    │         └─ 每個屬性的值：不知道是什麼，用之前要檢查
   │    └─ 屬性名稱的型別：任何文字都可以
   └─ 只是代號，名字隨便取，習慣寫 key
```

Day 07 說過不要用 `as`，因為它只是宣稱、不做檢查。這裡是少數的例外：**先檢查，再用 `as`**。上一行已經用程式確認它是物件，宣稱就是真的：

```ts
function describeField(value: unknown, name: string): string {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return "不是物件";
  }
  // Checked above: value is an object, so this claim is true.
  const record = value as { [key: string]: unknown };
  return `${name} 是 ${typeof record[name]}`;
}

console.log(describeField({ title: "買牛奶", done: false }, "done"));
console.log(describeField({ title: "買牛奶" }, "done"));
console.log(describeField(["買牛奶"], "title"));
```

輸出：

```text
done 是 boolean
done 是 undefined
不是物件
```

`record[name]` 的型別是 `unknown`，要用 `typeof` 檢查過才能當成文字或數字使用。練習 2 用這個方法寫一個通用的檢查函式。Day 11 讀 JSON 檔、Day 15 收 HTTP request 時，你會用同樣的想法檢查外面來的每一筆資料。

## 這門課裡哪裡出現過

- **Day 01 的 `typeof` 與型別推論**：`let completedDays = 0` 推論出 `number`。
- **Day 02 第 3 節**：已經把型別畫成集合，`Priority` 圈出 `string` 裡的三個值。
- **Day 04 第 3 節與第 6 節**：值與參考說明了陣列共變的漏洞；`Todo[]` 可以傳給 `readonly Todo[]` 是子型別。
- **Day 06 第 6 節**：`catch` 拿到 `unknown`，因為 `throw` 可以丟出任何值。
- **Day 07 第 4–6 節**：`any`、`unknown`、`as` 與 `as const`；`examples/02-any-vs-unknown.ts` 的 `titleLengthLoose` 就是 `any` 的漏洞。
- **Day 09 的 `examples/01-interface-implements.ts`**：多出 `topUp()` 的 `EasyCardPayment` 仍是 `PaymentMethod`；`BrokenPayment` 的 `TS2420`。
- **CS 05 的靜態與動態型別**：第 2 節再加上「強與弱」這條軸。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/14
```

| 練習                                                           | 內容                                 | 類型 |
| -------------------------------------------------------------- | ------------------------------------ | ---- |
| [`01-types-as-sets.ts`](exercises/01-types-as-sets.ts)         | 用名單算聯集、交集，判斷放不放得進去 | 必修 |
| [`02-runtime-checks.ts`](exercises/02-runtime-checks.ts)       | 讀出型別標籤；在執行時檢查物件的形狀 | 必修 |
| [`03-mini-type-checker.ts`](exercises/03-mini-type-checker.ts) | 在語法樹上算出型別的迷你型別檢查器   | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-types-as-sets.ts`（必修）

把第 1 節的名單寫成程式。型別在這裡寫成它允許的值組成的陣列，例如 `["low", "medium", "high"]` 代表 `"low" | "medium" | "high"`；空陣列代表 `never`，什麼值都不允許。不可以改動傳進來的陣列，答案是新的陣列。想記住已經看過哪些值，可以用 CS 10 的 `Set`（`has` 問有沒有，`add` 放進去），用 Day 04 的 `some` 也可以。

- **`unionOf(a, b)`**：`a` 或 `b` 允許的每一個值，也就是聯集 `a | b`。每個值只出現一次：先依 `a` 的順序放 `a` 的值，再依 `b` 的順序補上答案裡還沒有的值。
- **`intersectionOf(a, b)`**：只留 `a` 和 `b` 都允許的值，依 `a` 的順序，每個值只出現一次。兩者沒有共同的值時，答案是 `[]`（`never`）。
- **`isAssignable(source, target)`**：`source` 型別的值放得進需要 `target` 型別的地方時回傳 `true`，也就是 `source` 的每一個值都在 `target` 裡。順序不重要。空的 `source`（`never`）沒有任何值會違反規則，所以放得進任何地方，回傳 `true`。

### 練習 2：`02-runtime-checks.ts`（必修）

用第 2 節與第 7 節的工具，在執行時檢查值。`typeof value` 會得到 `"string"`、`"number"`、`"boolean"`、`"undefined"`、`"object"` 或 `"function"`（另外還有兩種，這裡用不到）；遇到 `null` 和陣列也會得到 `"object"`。`Array.isArray(value)` 只有在 `value` 是陣列時才是 `true`。

- **`typeTag(value)`**：用一個短名稱說出這個值在執行時是什麼：`null` 回傳 `"null"`，陣列回傳 `"array"`，其他的值回傳 `typeof` 的結果。
- **`Field`**（已經寫好）：物件必須有的一個屬性 `name`，以及它的值用 `typeof` 必須得到的結果 `type`。
- **`matchesShape(value, fields)`**：`value` 是物件，而且有 `fields` 裡的每一個欄位時，回傳 `true`。是物件的意思是：`typeof` 得到 `"object"`、不是 `null`、也不是陣列。有每一個欄位的意思是：對每一個欄位，用 `typeof` 看同名屬性的值，要得到欄位的 `type`；不存在的屬性會得到 `"undefined"`，所以不符合。`fields` 沒提到的屬性沒關係：和 TypeScript 一樣，只看欄位要求的東西。沒有任何欄位時，每個這樣的物件都符合。要用變數裡的名字讀屬性，照第 7 節的做法：先確認 `value` 是物件，再寫 `const record = value as { [key: string]: unknown };`，之後 `record[field.name]` 的型別是 `unknown`，用 `typeof` 檢查。
- **`findInvalid(values, fields)`**：回傳 `values` 裡不符合 `fields` 的位置（索引），由小到大。全部都符合，或 `values` 是空陣列時，回傳 `[]`。

### 練習 3：`03-mini-type-checker.ts`（加練）

程式在這裡是一棵由 `Expr` 節點組成的語法樹（CS 13）。`typeOf` 不執行程式，只算出節點的型別，就像 `bun check` 做的事。`"number"`、`"string"`、`"boolean"` 節點放一個值，沒有子節點；`"add"`、`"equals"`、`"if"` 節點的子節點放在 `args` 裡。

- **`argAt(expr, index)`**（已經寫好）：回傳 `expr` 第 `index` 個位置的子節點（0 是第一個）。用它，不要自己讀 `expr.args`。那個子節點不存在時，它丟出 `語法錯誤：<kind> 缺少第 <index + 1> 個子節點`，例如 `語法錯誤：add 缺少第 2 個子節點`。
- **`typeOf(expr)`**：依下面的規則回傳 `expr` 的型別。
  - `"number"`、`"string"`、`"boolean"`：型別就是 `kind` 本身，不用看 `value`。
  - `"add"`（2 個子節點）：兩個 number 得到 `"number"`，兩個 string 得到 `"string"`。其他情況丟出 `型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 <left> 和 <right>`。
  - `"equals"`（2 個子節點）：兩邊的型別必須相同，答案是 `"boolean"`。否則丟出 `型別錯誤：equals 的兩邊型別必須相同，拿到 <left> 和 <right>`。
  - `"if"`（3 個子節點：條件、成立時、不成立時）：條件必須是 `"boolean"`，否則丟出 `型別錯誤：if 的條件必須是 boolean，拿到 <type>`。兩個分支的型別必須相同，那個型別就是答案；否則丟出 `型別錯誤：if 的兩個分支型別必須相同，拿到 <then> 和 <else>`。
  - 用 `switch` 依 `expr.kind` 分開處理，每個 `case` 都要 `return` 或 `throw`（改用一串 `if` 的話，最後少了 `return` 或 `throw`，`bun check` 會回報 `TS2366`）。把每個 `case` 的內容包在 `{ }` 裡，例如 `case "add": { ... }`，每個 `case` 才能宣告自己的 `left` 和 `right`；Day 05 的 `examples/05-todo-cli.ts` 也是這樣寫。每個子節點的型別用 `typeOf` 自己算（遞迴，CS 08），所以子節點裡的錯誤會原封不動地丟出來。`"if"` 先檢查條件，再檢查兩個分支。

### 延伸挑戰（加練）

1. 用練習 1 的 `isAssignable` 寫出 `isSameType(a, b)`：兩份名單的順序不同、允許的值卻完全一樣時回傳 `true`。
2. 讓練習 2 的 `Field` 多一個屬性 `optional?: boolean`：`optional` 是 `true` 的欄位可以不存在，但存在時型別要對。這就是 Day 02 的選用屬性。
3. 替練習 3 寫一個 `evaluate(expr)`，真的把值算出來。想一想：通過 `typeOf` 的樹，`evaluate` 還可能遇到「數字加上 `true`」嗎？這就是學術背景說的「well-typed programs cannot go wrong」。

## 面試會怎麼問

**問：TypeScript 是結構型別還是名目型別？差在哪裡？**

回答重點：結構型別。只要形狀符合（屬性和方法都有、型別也對）就能指派，不看名字，所以沒寫 `implements` 的類別也能當成介面用。名目型別（Java、Rust）看名字，要明寫遵守哪個介面，欄位相同但名字不同的型別也不能互換。

**問：`any` 和 `unknown` 差在哪裡？什麼時候用 `unknown`？**

回答重點：兩者都能接受任何值。`any` 關掉檢查，什麼操作都放行，而且會擴散；`unknown` 什麼操作都要先檢查才能做。不知道型別的值，例如外面來的資料、`catch` 的錯誤，用 `unknown`，檢查之後型別自然縮小。

**問：TypeScript 的型別在執行時還存在嗎？外部資料要怎麼處理？**

回答重點：不存在，執行前就被擦掉，所以型別保護不了 API 回應、檔案內容這類外部資料。外部資料先當成 `unknown`，在進入系統的地方用 `typeof`、`Array.isArray` 等執行時檢查確認形狀，通過了才當成對應的型別使用。

## 到了 Rust

Rust 是名目型別。兩個型別長得一樣，名字不同就不能互換，第 5 節「500 公克被當成 500 元」會被編譯器擋下。這是 Rust 的寫法，Rust 課會再教：

```rust
struct Meters(f64);
struct Seconds(f64);

fn run(distance: Meters) {}

fn main() {
    run(Seconds(3.0)); // error[E0308]: mismatched types
}
```

- **介面要明寫**：Rust 的介面叫做 trait，要寫 `impl PaymentMethod for LinePayment` 明講「我遵守這份合約」，形狀一樣也不會自動算數。
- **推論看整個函式**：`let mut prices = Vec::new();` 之後寫 `prices.push(30);`，Rust 會從整個函式怎麼用這個變數，推論出這是放 `i32` 整數的 `Vec`。TypeScript 也做得到一部分，但這門課的規範是空陣列一律寫出型別，例如 `const result: string[] = []`。
- **沒有 `any`，也沒有 `null`**：可能沒有值的地方用 CS 11 看過的 `Option`（`Some` 或 `None`），編譯器會逼你處理 `None`。
- **繞過檢查要明寫 `unsafe`**：編譯器無法確認安全的事，只能寫在 `unsafe` 區塊裡，讀程式的人一眼就看得到哪裡要特別小心。

## 學術背景

型別的想法比電腦還早。1901 年，英國哲學家 Bertrand Russell 發現集合論裡有個由「一個集合包含自己」引起的悖論；1908 年他發表〈Mathematical Logic as Based on the Theory of Types〉，把東西分成一層一層的**型別**，讓這種說法寫不出來。1940 年，CS 00 與 CS 05 提過的 Alonzo Church 把型別加進他的 lambda calculus，發表〈A Formulation of the Simple Theory of Types〉，用型別排除沒有意義的式子，成為程式語言型別系統最重要的數學源頭之一。1978 年，英國的 Robin Milner 發表〈A Theory of Type Polymorphism in Programming〉：他延伸 Roger Hindley 更早的方法，寫出不用標註就能自動推論型別的演算法，用在 ML 語言上，並證明了一句後來常被引用的話：通過型別檢查的程式，執行時不會「出錯」（well-typed programs cannot go wrong），也就是第 6 節說的健全。Milner 因為 ML 等貢獻，在 1991 年得到圖靈獎。

## 選讀

- TypeScript Handbook，〈Type Compatibility〉（英文）：官方說明結構型別怎麼比對物件與函式；開頭的「A Note on Soundness」說明 TypeScript 在哪些地方刻意不健全。
- Luca Cardelli，〈Type Systems〉（英文，CRC 出版的電腦科學手冊其中一章）：第 1 節 Introduction 是文字說明，不需要數學背景，定義了執行錯誤、健全（type sound）、靜態與動態檢查這些名詞；後面是正式的數學，可以先跳過。

## 自我檢查清單

- [ ] 能用名單的比喻說出 `never`、literal type、`string`、`unknown` 各是多大的名單，並判斷一個型別放不放得進另一個型別。
- [ ] 能說出靜態與動態、強與弱是兩件不同的事，以及 `typeof null` 為什麼是 `"object"`。
- [ ] 能說出 `const`、`let`、`as const` 推論出的型別有什麼不同。
- [ ] 能說出屬性比較多的物件為什麼是子型別，以及結構型別與名目型別的差別。
- [ ] 能舉出 `any`、`as`、陣列共變、型別擦除這四個漏洞，並說出外面來的資料為什麼要在執行時檢查。
- [ ] `bun test cs/14` 全部通過。

## 下一課

[Day 10 — 物件導向（三）：繼承與組合、分層架構](../../day-10-oop-composition-layers/README.md)：Day 10 的 `extends` 讓子類別成為父類別的子型別，正好用這一課的名單來理解；副線的下一課 CS 15 程式設計典範，建議在 Day 10 之後讀。
