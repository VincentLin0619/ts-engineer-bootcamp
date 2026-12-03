# CS 17 — 記憶體管理

> 電腦科學副線｜建議在 Day 11 之後｜約 50 分鐘

CS 05 說 JavaScript 有垃圾回收、Rust 沒有；CS 09 說 TypeScript 的參考是「替你管好的指標」。到底是誰在管、什麼時候管、怎麼管？這一課先把程式的記憶體分成兩區：做完就清空的 stack，和要借要還的 heap。再看三種「還」的方法：寫程式的人自己還、垃圾回收幫你收、Rust 用所有權規則自動還。這是 Rust 課最核心的觀念，也是面試常問「stack 和 heap 差在哪」「有垃圾回收為什麼還會記憶體洩漏」的答案。

## 學習目標

完成這一課後，你能夠：

- 說出 stack 和 heap 各放什麼，以及變數裡存的參考指向哪裡。
- 說出配置與釋放是什麼，並用「總空位夠卻放不下」說明碎片化。
- 說出手動管理記憶體的三種錯誤：記憶體洩漏、use-after-free、重複釋放，以及它們為什麼是安全問題。
- 說出參考計數與標記清除怎麼找出「沒人在用」的記憶體，以及循環參考為什麼難倒參考計數。
- 舉出 JavaScript 程式裡常見的記憶體洩漏，並說出 Rust 的所有權怎麼做到不用垃圾回收、也不用手動釋放。

## 觀念說明

### 1. 兩個地方：書桌和書庫

CS 04 說過，作業系統替每個行程劃出一塊自己的記憶體。這一課把這塊記憶體想成一間圖書館，裡面有兩個地方：

- **書桌**：小，但伸手就拿得到。每接一件工作，就在桌上疊一張新的筆記紙，寫著這件工作要用的東西；工作做完，最上面那張紙直接丟掉。
- **書庫**：大，放得下各種大小的書，也可以放很久。但借書要登記，看完要還。

程式的記憶體也分成這兩區。兩區都在記憶體（RAM）裡，和 CS 00 的冰箱（SSD）無關。

書桌是 **stack**，Day 03 的 call stack 就放在這裡。每呼叫一次函式，就在 stack 最上面劃出一塊，放這次呼叫的參數和函式裡宣告的變數（叫做區域變數，local variable）。這一塊就是那張筆記紙，正式名稱叫做**堆疊框（stack frame）**。函式 return 時整塊收回，不用登記，所以非常快。缺點是小：CS 08 的遞迴停不下來時，筆記紙疊到天花板，就是 stack overflow。

書庫是 **heap**（堆積）。物件和陣列放在這裡：它們的大小事先不知道（陣列可以一直 `push`），而且常常要比建立它的函式活得更久。CS 08 的「到了 Rust」說 `Box` 把娃娃放到「記憶體的另一個地方」，指的就是 heap。資料結構裡也有一種叫 heap 的東西，和這裡的 heap 只是同名，沒有關係。

看一段程式，想想每個值放在哪裡：

```ts
type Book = { title: string; pages: number };

function borrowBook(title: string): Book {
  const pages = 96; // a local variable: lives on this call's sheet
  const book: Book = { title: title, pages: pages }; // the object goes to the heap
  return book; // only the reference is handed back
}

const myBook = borrowBook("小王子");
console.log(myBook.title, myBook.pages);
```

輸出 `小王子 96`。`borrowBook` 執行時，stack 上有它的筆記紙，寫著 `title`、`pages`、`book`。物件本身在 heap 裡，`book` 存的只是它在書庫的位置，也就是 Day 04 的**參考**、CS 09 的**指標**，像一張寫著書架號碼的借書單。return 之後，筆記紙丟掉了，`pages` 這些變數跟著消失；物件卻還在 heap 裡，因為 `myBook` 拿到了那張借書單的影本。

> ▶ 插畫：[`borrowBook` 的筆記紙疊在書桌上、物件放進書庫；return 後筆記紙丟掉，`myBook` 拿到同一個參考](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/17-memory-management/#story-cs17-stack-and-heap)

```mermaid
flowchart LR
  subgraph stack["stack（書桌）"]
    F2["borrowBook 的筆記紙<br/>title、pages、book<br/>return 時整張丟掉"]
    F1["主程式的筆記紙<br/>myBook"]
  end
  subgraph heap["heap（書庫）"]
    O1["{ title: &quot;小王子&quot;, pages: 96 }"]
  end
  F2 -->|"book 存的是參考"| O1
  F1 -->|"return 之後<br/>拿到同一個參考"| O1
```

重點：

- stack 上的東西跟著函式呼叫來、跟著 return 走，不用任何人管。
- heap 上的東西沒有「自然結束」的時間點，所以需要有人決定什麼時候還。這一課剩下的內容都在講「誰來還」。
- JavaScript 引擎會做很多最佳化，實際的擺法不一定完全照這樣，但大部分程式語言都能用這個模型來理解。

### 2. 配置與釋放：借書和還書

向 heap 要一塊空間，叫做**配置（allocate）**；用完還回去，叫做**釋放（free，也叫 deallocate）**。負責記住哪些位置借出去了、哪些還空著的程式，叫做**配置器（allocator）**，就是書庫的借還書櫃台。

櫃台怎麼找空位？最直覺的方法叫做 **first fit**：從第一格開始往後找，遇到第一段夠長的連續空位就用它。把書庫想成一排 10 格的書架（■ 是借出去的，□ 是空的）：

```text
位置                    0 1 2 3 4 5 6 7 8 9
借 3 格（A）：從 0 開始  ■ ■ ■ □ □ □ □ □ □ □
借 2 格（B）：從 3 開始  ■ ■ ■ ■ ■ □ □ □ □ □
借 3 格（C）：從 5 開始  ■ ■ ■ ■ ■ ■ ■ ■ □ □
還 B                    ■ ■ ■ □ □ ■ ■ ■ □ □
借 1 格（D）：從 3 開始  ■ ■ ■ ■ □ ■ ■ ■ □ □
借 3 格（E）：找不到     空位共 3 格，最長卻只有連續 2 格
```

> ▶ 插畫：[櫃台用 first fit 在 10 格書架上找空位：借 1 格找到第 3 格，借 3 格找不到](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/17-memory-management/#story-cs17-first-fit)

```mermaid
flowchart TD
  A["從第 0 格開始找"] -->|"開始"| B{"從這裡起<br/>連續的空格夠嗎？"}
  B -->|"夠"| C["把這幾格標成占用<br/>回傳開頭的位置"]
  B -->|"不夠"| D{"後面還有空格嗎？"}
  D -->|"有"| E["跳到下一段空格的開頭"]
  E -->|"再檢查一次"| B
  D -->|"沒有"| F["借不到，回傳 −1"]
```

最後一步借不到 E，空位明明有 3 格，卻散在兩個地方。一套 3 冊的套書要放在一起，零散的空位再多也放不下。這種「空間被切得零零碎碎」的現象，叫做**碎片化（fragmentation）**。程式跑得越久、借還越頻繁，碎片越多。真正的配置器有更聰明的找法，但沒辦法完全避免；有些垃圾回收器會順便把物件搬到一起，把碎片合併成大塊。練習 1 會寫出這個櫃台。

### 3. 手動管理：自己記得還書

最直接的做法，是讓寫程式的人自己借、自己還。C 語言就是這樣：`malloc` 借一塊、`free` 還回去。下面是 C 的寫法，只要看懂形狀：

```c
#include <stdlib.h>

int main(void) {
  int *scores = malloc(3 * sizeof(int)); // borrow room for 3 ints
  scores[0] = 90;                        // use it
  free(scores);                          // give it back
  // scores[0] = 80;  use after free: that room may belong to someone else
  // free(scores);    double free: the allocator's records get corrupted
  return 0;
}
```

自由的代價，是三種常見的錯誤：

| 錯誤                         | 圖書館裡的樣子                                             | 後果                                             |
| ---------------------------- | ---------------------------------------------------------- | ------------------------------------------------ |
| 記憶體洩漏（memory leak）    | 借了書忘了還                                               | 程式用的記憶體越來越多，最後變慢或被作業系統停掉 |
| use-after-free（釋放後使用） | 書還了，又照著舊的書架號碼去拿；那一格可能已經放了別人的書 | 讀到別人的資料，甚至改壞它                       |
| 重複釋放（double free）      | 同一本書還兩次                                             | 櫃台的紀錄亂掉，同一格可能被借給兩個人           |

後兩種不只是當掉而已。攻擊者可以設法讓自己的資料剛好放進那個被還掉的位置，程式就會把攻擊者的資料當成自己的來用，甚至執行攻擊者準備的程式。這類錯誤統稱**記憶體安全**（memory safety）問題，在大型軟體裡非常多：

- 微軟安全回應中心（MSRC）2019 年的文章說，微軟每年替漏洞指派 CVE 編號（公開的漏洞編號）的那些漏洞裡，大約 70% 是記憶體安全問題。原文：「~70% of the vulnerabilities Microsoft assigns a CVE each year continue to be memory safety issues」。
- Chrome 瀏覽器的開源專案 Chromium 統計 2015 年以來嚴重等級為高或危急的安全漏洞，大約 70% 是記憶體安全問題，其中一半是 use-after-free。原文：「Around 70% of our high severity security bugs are memory unsafety problems (that is, mistakes with C/C++ pointers). Half of those are use-after-free bugs.」

這兩個團隊都有世界級的工程師，還是一直犯這種錯。可見問題不在「小心一點」，而在「靠人記得還」這個做法本身。

### 4. 垃圾回收：館員定期巡視

CS 05 用清潔員比喻**垃圾回收（garbage collection）**。換成圖書館，就是一位館員定期巡視書庫，把沒人在看的書收回去。難的是：館員怎麼知道一本書「沒人在看」？有兩種主要的做法。

第一種叫做**參考計數（reference counting）**。每本書夾一張卡片，記著現在有幾張借書單指著它。多一張影本就加一，一張借書單作廢就減一；變成 0 的那一刻，立刻收回。好處是馬上就收，不用停下來巡。壞處是**循環參考（circular reference）**：兩本書裡各夾著一張指向對方的借書單，外面沒有任何人指著它們，兩張卡片卻都寫著 1，永遠收不回。

第二種叫做**標記清除（mark and sweep）**。館員從**根**（root）出發：根是程式不用經過別人就拿得到的參考，例如每張筆記紙上的變數，以及檔案最外層的變數（Day 03 的作用域）。CS 16 的樹只有最上面一個根；這裡的根可以有很多個，它們是館員巡視的起點，所以練習 2 的 `roots` 是一個陣列。館員沿著參考一路走，走到的書都做記號（標記）；走完之後，沒有記號的全部收回（清除）。這就是 CS 16 的圖走訪：物件是節點，參考是邊。

下面這張圖裡，A、B、C 從根走得到，會留下；D 和 E 互相指著，參考計數都是 1，但從根走不到，標記清除會把它們收掉：

> ▶ 插畫：[參考計數收不回互相指著的 D 和 E；標記清除從根走一遍，收回走不到的](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/17-memory-management/#story-cs17-mark-and-sweep)

```mermaid
flowchart LR
  R["根<br/>筆記紙上的變數"] -->|"參考"| A["物件 A"]
  A -->|"參考"| B["物件 B"]
  A -->|"參考"| C["物件 C"]
  D["物件 D"] -->|"參考"| E["物件 E"]
  E -->|"參考"| D
```

MDN 的說法是，現在所有主流的 JavaScript 引擎用的都是標記清除這一類的垃圾回收。它有兩個你會聽到的名詞，知道概念就好：

- **暫停**：館員巡視時，程式得停下來等，就是 CS 05 說的「廚師得稍微停一下」。引擎會把巡視拆成很多小段，讓每次暫停短到感覺不出來。
- **分代回收（generational collection）**：大部分物件很快就沒人用了，例如 Day 11 的 `findAll` 每次建出來的 `Todo`。所以引擎把新物件和老物件分開放：新的那區常常巡，撐過幾輪的搬到老的那區，很少巡。

練習 2 會寫出標記、清除與參考計數，親眼看到循環參考的計數永遠不是 0。

### 5. 有垃圾回收，還是會洩漏

垃圾回收收的是「走不到」的東西，不是「用不到」的東西。只要程式某處還留著參考，館員就不敢收，就算你再也不會用它。伺服器一跑就是好幾個月，這種洩漏會讓記憶體一路往上爬：打開 CS 04 的「活動監視器」，會看到它的記憶體欄位一直變大。常見的有三種。

**一直變大的陣列或 `Map`**。用 CS 10 的 `Map` 記住算過的結果，下次直接拿，叫做快取。但只放不刪，它就會一直長大：

```ts
const cache = new Map<string, string>();

function renderPage(path: string): string {
  const saved = cache.get(path);
  if (saved !== undefined) {
    return saved;
  }
  const html = `<h1>${path}</h1>`;
  cache.set(path, html); // kept forever: nothing ever deletes it
  return html;
}

for (let i = 1; i <= 100000; i++) {
  renderPage(`/todos/${i}`);
}
console.log(cache.size);
```

輸出 `100000`。每個網址只看過一次，十萬份結果卻全部留著。解法是限制數量，舊的刪掉。

**closure 抓住大物件**。函式裡建立的函式，會記得它被建立時周圍的變數（Day 03 的作用域），這叫做 closure，CS 15 有詳細說明。被記住的變數不會被回收：

```ts
function loadReport(): () => string {
  const rows: string[] = [];
  for (let i = 1; i <= 100000; i++) {
    rows.push(`第 ${i} 筆資料`);
  }
  return () => `共 ${rows.length} 筆`; // keeps all 100000 rows alive
}

const report = loadReport();
console.log(report());
```

輸出 `共 100000 筆`。回傳的函式只需要一個數字，卻記住了整個 `rows`，所以只要 `report` 還在，十萬筆資料就得一起留著。改成在 return 之前先算好 `const count = rows.length;`，再回傳 `` () => `共 ${count} 筆` ``，函式只記得 `count`，`rows` 在 `loadReport` 結束後就能被回收。

**忘了清掉的計時器**。Day 11 的 `setTimeout` 只執行一次；`setInterval(函式, 毫秒)` 則是每隔幾毫秒執行一次，直到你把它回傳的值交給 `clearInterval` 為止：

```ts
let checks = 0;
const timer = setInterval(() => {
  checks++;
  console.log(`第 ${checks} 次檢查新訊息`);
  if (checks === 3) {
    clearInterval(timer); // without this line, the program never ends
  }
}, 100);
```

它每 100 毫秒印一行，印出 `第 1 次檢查新訊息` 到 `第 3 次檢查新訊息` 三行後，程式就結束了。拿掉 `clearInterval` 那一行，程式會一直印下去，`bun run` 永遠不會結束，要按 Ctrl+C 中斷。計時器還在，它的函式和函式記住的一切就都被留著。

### 6. 所有權：每本書只登記在一個人名下

Rust 走第三條路：不靠人記得還，也不派館員巡視，而是讓每本書只登記在一個人名下。規則叫做**所有權（ownership）**：

1. 每個值都有一個**擁有者（owner）**，同一時間只有一個。
2. 擁有者離開作用域（Day 03 的那對大括號）時，值自動釋放：人離開圖書館，登記在他名下的書自動歸還。
3. 把值交給另一個變數，叫做**移交（move）**：登記轉到新的人名下，原本的變數不能再用。
4. 只想讓別人看一下、不轉登記，叫做**借用（borrow）**。

這些規則由編譯器在執行之前檢查。所以執行時不用館員、沒有暫停；還書是自動的，一般情況下不會忘了還；移交之後舊的名字就不能再用，所以還了又用、還兩次這兩種錯誤，在一般的 Rust 程式裡根本編譯不過。

> ▶ 插畫：[`s1` 移交給 `s2` 之後不能再用；`s2` 離開作用域，書自動還回書庫](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/17-memory-management/#story-cs17-ownership-move)

```mermaid
flowchart TD
  A["建立 s1<br/>s1 是擁有者"] -->|"把 s1 交給 s2"| B["移交：s2 是擁有者<br/>s1 不能再用"]
  B -->|"之後又用了 s1"| C["編譯器擋下來<br/>程式編譯不過"]
  B -->|"s2 離開作用域"| D["自動釋放<br/>書還回書庫"]
```

用練習 3 的寫法走一次（作用域在最後一步之後結束）：

| 第幾步 | 動作       | a        | b    | 結果                                 |
| ------ | ---------- | -------- | ---- | ------------------------------------ |
| 1      | 建立 a     | 擁有     |      |                                      |
| 2      | a 移交給 b | 已經移交 | 擁有 |                                      |
| 3      | 使用 a     | 已經移交 | 擁有 | 錯誤：a 的值已經移交給 b，不能再使用 |
| 結束   | 作用域結束 |          | 釋放 | 只有 b 擁有值，所以只釋放一次        |

## 這門課裡哪裡出現過

- **Day 03 的作用域與 call stack**：`examples/04-functions.ts` 裡，`addTax` 的 `tax` 只活在那一次呼叫的堆疊框裡，`addTax` return 就消失了，所以函式外面看不到它。
- **Day 04 的值與參考**：`examples/02-value-vs-reference.ts` 的 `original` 和 `sameTodo`，是兩張借書單影本指著 heap 裡同一個物件。
- **Day 11 的 `InMemoryTodoRepository`**：`examples/todo/in-memory-todo-repository.ts` 的 `findAll` 每次用 `map` 建出新的 `Todo`，用完沒人參考，就交給垃圾回收；`#rows` 一直被 repository 留著，所以待辦事項不會被收走。這是故意的，不是洩漏。
- **Day 11 的 `setTimeout`**：`examples/03-event-loop.ts`。第 5 節的 `setInterval` 是它的重複版。
- **CS 08 的 stack overflow 與 `Box`**：第 1 節說明 stack 為什麼會滿、`Box` 放到哪裡。
- **CS 10 的 `Map`、CS 11 的佇列、CS 16 的圖走訪**：練習 2 用佇列走完所有參考，就是一次圖走訪。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/17
```

| 練習                                                           | 內容                                     | 類型 |
| -------------------------------------------------------------- | ---------------------------------------- | ---- |
| [`01-allocator.ts`](exercises/01-allocator.ts)                 | first fit 配置、釋放與抓出重複釋放；碎片 | 必修 |
| [`02-garbage-collector.ts`](exercises/02-garbage-collector.ts) | 標記、清除，以及參考計數的循環參考       | 必修 |
| [`03-ownership.ts`](exercises/03-ownership.ts)                 | 模擬 Rust 的所有權檢查與釋放順序         | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-allocator.ts`（必修）

寫出第 2 節的借還書櫃台。記憶體是一個 `boolean[]`：`true` 代表這一格被占用，`false` 代表空著。為了貼近真正的配置器，`allocate` 和 `release` 會直接改動傳進來的陣列。用索引讀出的值型別是 `boolean | undefined`：寫 `cells[i] === true` 判斷「被占用」，就不用另外排除 `undefined`。

- **`allocate(cells, size)`**：first fit。從左邊開始，找出第一段連續 `size` 個空格，把它們標成占用（`true`），回傳第一格的位置。沒有任何一段夠長時回傳 `-1`，`cells` 維持不變。`size` 一定是 1 以上。
- **`release(cells, start, size)`**：把從 `start` 開始的 `size` 格標回空的（`false`）。這個範圍一定在陣列裡面。範圍裡只要有一格已經是空的，就是重複釋放：丟出 `Error`，訊息是 `重複釋放：位置 N 已經是空的`，N 是範圍裡第一個空格的位置，而且 `cells` 維持不變（先檢查完整個範圍，再動手改）。
- **`largestFreeBlock(cells)`**：回傳最長的一段連續空格有幾格。沒有空格或陣列是空的時回傳 `0`。

### 練習 2：`02-garbage-collector.ts`（必修）

寫出第 4 節的兩種垃圾回收。heap 裡每個物件有 `id`，以及 `refs`：它指著的那些物件的 `id`。`roots` 是程式直接拿得到的 `id`，像它的變數。`refs` 或 `roots` 裡不屬於任何物件的 `id` 一律略過。這三個函式都不可以改動 `objects` 和 `roots`。用 `id` 找物件時（用 `find`，或先建一個 `Map`），找到的值型別會多一個 `undefined`，使用之前先用 `if` 檢查。

- **`reachable(objects, roots)`**：標記。回傳從根出發、沿著 `refs` 走得到的每個物件的 `id`，依第一次走到的順序。用一個佇列：先依序看每個根，如果它是某個物件的 `id`、而且還沒看過，就記成看過，排到佇列最後面。然後從佇列最前面一次拿一個 `id` 出來，依序看那個物件的每個 `refs`：如果是某個物件的 `id`、而且還沒看過，就記成看過，排到最後面。答案是被記成看過的順序。沒有根時回傳 `[]`。
- **`collectGarbage(objects, roots)`**：清除。把物件分成兩組：`alive` 放從根走得到的物件（物件本身，照它們在 `objects` 裡的順序）；`collected` 放其他物件的 `id`（也照在 `objects` 裡的順序）。用 `reachable`。回傳 `{ alive, collected }`。
- **`referenceCounts(objects)`**：參考計數。回傳一個 `Map`，key 是每個物件的 `id`，value 是所有物件的 `refs` 裡總共有幾個指著它（指著自己也算）。根不算。沒有任何 `refs` 指著的物件是 `0`。兩個互相指著的物件，計數永遠都是 1，就算沒有任何根走得到它們，參考計數也永遠不會釋放它們。

### 練習 3：`03-ownership.ts`（加練）

模擬第 6 節 Rust 編譯器的所有權檢查。程式是一串步驟，從 1 開始編號：

- `create`：新的變數 `name` 擁有一個新的值。
- `move`：`name` 的值移交給新的變數 `to`。`name` 不再擁有任何東西，`to` 擁有這個值。只有 `move` 會有 `to`，而且一定有。
- `use`：程式讀取 `name`。
- `end`：`name` 離開作用域，從此不存在。如果它還擁有值，這個值在這一步釋放；如果它的值已經移交出去，什麼都不釋放。

`create` 的 `name` 和 `move` 的 `to`，一定是前面的步驟沒用過的新名字。錯誤有兩種：`use` 或 `move` 一個值已經移交出去的變數，訊息是 `第 N 步：NAME 的值已經移交給 TO，不能再使用`，TO 是 NAME 的值移交過去的那個變數；`use`、`move` 或 `end` 一個不存在的名字（從來沒建立過，或已經離開作用域），訊息是 `第 N 步：找不到變數 NAME`。出錯的那一步什麼都不改。`to` 在型別裡是選用屬性，使用之前先用 `if (step.to !== undefined)` 檢查。可以另外寫一個兩個函式共用的輔助函式。

- **`checkOwnership(steps)`**：依步驟的順序，回傳所有錯誤訊息。沒有錯誤時回傳 `[]`。
- **`dropOrder(steps)`**：依釋放的順序，回傳被釋放的值的擁有者名字。`end` 一個還擁有值的變數時，在那一步釋放。最後一步之後，所有還擁有值的變數一起釋放，越晚建立的越先釋放，也就是建立順序反過來（`move` 在那一步建立 `to`）。出錯的步驟什麼都不改，和 `checkOwnership` 一樣。

### 延伸挑戰（加練）

1. 練習 1 的 `allocate` 是 first fit。另一種做法叫 **best fit**：在所有夠長的空位裡，挑最短的那一段。用 best fit 重做第 2 節那排書架，結果一樣嗎？再想一個 first fit 和 best fit 放的位置不同的例子。
2. 把練習 2 的 `reachable` 改成用 CS 08 的遞迴走（一路走到底再回頭），結果的順序有什麼不同？被回收的物件會不會變？
3. 練習 3 加上第五種動作 `borrow`：把 `name` 借給 `to` 看，`name` 仍然是擁有者。想一想，`to` 能不能比 `name` 活得更久？如果 `name` 先 `end`，`to` 手上的參考會變成什麼？Rust 怎麼擋下這種情況？

## 面試會怎麼問

**問：stack 和 heap 有什麼不同？**

回答重點：stack 放每次函式呼叫的參數和區域變數，呼叫時配置、return 時整塊收回，非常快，但空間小，太深的遞迴會 stack overflow；heap 放大小不固定、要活得比函式久的資料，例如物件和陣列，配置比較慢，而且要有人負責釋放：手動、垃圾回收或所有權。

**問：垃圾回收怎麼知道哪些記憶體可以回收？參考計數有什麼缺點？**

回答重點：標記清除從根（stack 上的變數、最外層的變數）沿著參考走，走得到的留下，走不到的回收；參考計數記錄每個物件被幾個參考指著，變成 0 就回收。參考計數收不掉循環參考：兩個物件互相指著，計數永遠不是 0。

**問：有垃圾回收的語言，還會記憶體洩漏嗎？**

回答重點：會。垃圾回收只收走不到的東西，程式還留著參考就不會收。常見的例子是只放不刪的快取、closure 抓住用不到的大物件、忘了清掉的計時器。

## 到了 Rust

第 6 節的規則，Rust 課會一條一條練。先看它們長什麼樣子。這是 Rust 的寫法，Rust 課會再教：

```rust
let s1 = String::from("小王子");
let s2 = s1;          // the value moves to s2
println!("{}", s2);   // 小王子
// println!("{}", s1); // error[E0382]: borrow of moved value: `s1`
```

- `String` 的文字放在 heap，`s1` 在 stack 上記著它的位置。`let s2 = s1;` 是移交，之後再用 `s1`，編譯器回報錯誤代碼 E0382。
- 擁有者離開大括號時，Rust 自動呼叫一個叫 `drop` 的函式把記憶體還回去，不用寫 `free`，也沒有垃圾回收。
- 借用寫成 `&`：呼叫函式時傳 `&title`，函式可以讀它，但擁有者還是 `title`，函式結束時不會把它釋放。

最後是 CS 08 留下的問題：為什麼遞迴的型別要寫 `Box`？CS 16 的樹也是這種型別。Rust 要在編譯時就知道每個值佔多少位元組，才能把它放進 stack 的筆記紙。節點裡直接放一整個節點，大小就算不完；`Box::new(值)` 把值放到 heap，自己只留一個固定大小的位址，問題就解決了：

```rust
struct Node {
    value: i32,
    next: Option<Box<Node>>, // the next node lives on the heap
}
```

## 學術背景

垃圾回收和 Lisp 語言一起誕生。John McCarthy 1960 年 4 月在《Communications of the ACM》發表 Lisp 的論文〈Recursive Functions of Symbolic Expressions and Their Computation by Machine, Part I〉，論文裡描述了一種回收方法：可用的記憶體用完時，先把從程式變數和 stack 走得到的部分都做記號，再把沒記號的收回，也就是標記清除。同一年 12 月，George E. Collins 在同一本期刊發表〈A method for overlapping and erasure of lists〉，用的就是參考計數。Rust 的所有權則站在前人的肩膀上：Rust 官方文件列出的影響來源裡，離開作用域就自動釋放、move 這些做法來自 C++，以「區域」管理記憶體的想法來自 ML Kit 與 Cyclone；Cyclone 是 AT&T 研究院和康乃爾大學的研究者在 2002 年發表的「安全版的 C」，目標就是擋下第 3 節那些記憶體錯誤。

## 選讀

- 《Rust 程式設計語言》第 4 章〈理解所有權〉：Rust 官方教科書 The Rust Programming Language 第 4 章〈Understanding Ownership〉（英文）的繁體中文社群翻譯，網址是 [rust-lang.tw/book-tw](https://rust-lang.tw/book-tw/ch04-00-understanding-ownership.html)。用 `String` 一步一步講 stack、heap、move 和借用，第 6 節的四條規則都在裡面，Rust 課開始前讀最好。
- MDN〈Memory management〉（英文）：JavaScript 的記憶體管理，含參考計數與標記清除的程式範例，也介紹了這一課沒講的 `WeakMap`：一種不會阻止垃圾回收的 `Map`。

## 自我檢查清單

- [ ] 能用書桌和書庫的比喻，說出 stack 和 heap 各放什麼，以及函式 return 時誰會消失。
- [ ] 能用一排書架說明 first fit 怎麼配置，以及碎片化為什麼會「總空位夠卻放不下」。
- [ ] 能說出記憶體洩漏、use-after-free、重複釋放各是什麼，以及為什麼記憶體安全是安全問題。
- [ ] 能說出參考計數和標記清除怎麼判斷「沒人在用」，以及循環參考為什麼收不掉。
- [ ] 能舉出 JavaScript 裡三種常見的記憶體洩漏，以及所有權的四條規則。
- [ ] `bun test cs/17` 全部通過。

## 下一課

[CS 18 — 並行](../18-concurrency/README.md)：這一課的記憶體一次只有一段程式在讀寫；下一課讓好幾條同時進行的工作（CS 04 提過的執行緒）一起讀寫同一塊記憶體，看看會出什麼錯，以及所有權的規則怎麼也幫 Rust 擋下其中一部分。
