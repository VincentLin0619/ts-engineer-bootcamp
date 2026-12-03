# CS 06 — 工程師的工具

> 電腦科學第 0 週｜Day 01 之前｜約 60 分鐘

這是第 0 週的最後一課，也是第一堂要動手的課。你會打開終端機、打下第一個指令、裝好 Bun 和編輯器，認識工程師每天都在用的 git，最後把這門課打開，停在 Day 01 的第一頁。

這一課以 Mac 為主。用 Windows 的話，遇到不一樣的地方會另外註明。

## 學習目標

完成這一課後，你能夠：

- 說出終端機和 shell 各是什麼，並用 `pwd`、`ls`、`cd` 在資料夾之間移動。
- 在自己的電腦上裝好 Bun，並確認版本。
- 用 VS Code 打開一個資料夾、編輯並儲存檔案。
- 說出 git 的 repository、commit、push 各是什麼，以及 git 和 GitHub 的差別。
- 用 `bun run study` 打開本機學習模式，看到 Day 01。

## 觀念說明

### 1. 終端機：用打字和電腦對話

在餐廳點餐有兩種方式：看著菜單上的圖片用手指，或直接跟店員說「大杯冰美式，少冰」。

平常用電腦是第一種：用滑鼠點按鈕、拖檔案，這種操作方式叫做**圖形介面（graphical user interface，簡稱 GUI）**。第二種是用打字的方式下指令，在一個叫做**終端機**（terminal）的 App 裡進行。

工程師常用終端機，因為打字下指令有幾個好處：

- **精準**：一行字說清楚要做什麼，不用在選單裡找按鈕。
- **可以重複、可以分享**：同一行指令，明天再打一次，結果一樣；寫在課文裡，別人照抄也一樣。這門課的步驟都是這樣寫的。
- **很多工具主要在終端機裡用**：Bun 沒有按鈕可以點；git 雖然也有圖形介面的工具，工程師大多還是在終端機裡用它。

**跟著做：打開終端機**。按 <kbd>⌘</kbd>+<kbd>空白鍵</kbd> 打開 Spotlight 搜尋，輸入「終端機」（或 Terminal），按 <kbd>Enter</kbd>。（Windows 請打開「終端機」或 PowerShell。）

你會看到一個視窗，裡面有一行類似這樣的字：

```text
amy@MacBook-Air ~ %
```

這一行叫做**提示字元（prompt）**，意思是「我準備好了，請說」。最後的 `%` 後面就是你打字的地方。（`amy` 是帳號名稱，你的畫面上會是你自己的。）

終端機只是一個視窗。真正聽懂你打的字、幫你執行的，是視窗裡的一個程式，叫做 **shell**。終端機是點餐的櫃台，shell 是聽你說話的店員。macOS 預設的 shell 叫做 zsh。

一個指令通常長這樣：先寫指令的名稱，再空一格，寫上要處理的東西。下面兩行可以照著打，每行按 <kbd>Enter</kbd>（`%` 是提示字元，不用打）：

```text
% ls Desktop
% ls -l Desktop
```

第一行列出 Desktop 資料夾裡有什麼；第二行也一樣，但會多列出詳細資料，例如檔案大小和修改時間。

`Desktop` 這種「要處理的東西」叫做**參數（argument）**；`-l` 這種以 `-` 開頭、改變做法的參數，叫做**選項（option）**。

第一次讓終端機讀桌面的內容時，macOS 可能會跳出視窗，問你是否允許「終端機」取用「桌面」檔案夾中的檔案。這是 macOS 在保護你的檔案，按「允許」（或「好」）。如果不小心按了「不允許」，到「系統設定」→「隱私權與安全性」→「檔案與檔案夾」→「終端機」，把「桌面檔案夾」打開（名稱可能依 macOS 版本略有不同）。

注意：這一課說的「指令」，英文是 command，意思是「請 shell 執行一個程式」，和 CS 04 裡 CPU 的指令（instruction）不一樣。打一個 `ls`，背後是 CPU 執行的上百萬個 instruction。

按下 <kbd>Enter</kbd> 之後發生的事，就是 CS 04 學過的東西：

> ▶ 插畫：[打 ls 按下 Enter 之後，shell、作業系統和 ls 各做了什麼](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/06-engineer-tools/#story-cs06-enter-ls)

```mermaid
flowchart TD
  T["你打 ls<br/>按下 Enter"] -->|"shell 讀到這一行"| SH["shell 找到<br/>叫做 ls 的程式"]
  SH -->|"請作業系統執行它"| OS["作業系統<br/>建立一個新的行程"]
  OS -->|"ls 開始跑"| P["ls 讀取<br/>資料夾的內容"]
  P -->|"把結果印出來"| OUT["終端機顯示檔名"]
  OUT -->|"ls 結束，shell 等你下一句"| PR["提示字元 % 又出現"]
```

### 2. 在資料夾之間移動

終端機永遠「站在」某一個資料夾裡，就像 Finder 視窗一定開著某個資料夾。這個資料夾叫做**目前所在的資料夾（working directory）**，CS 04 的相對路徑就是從這裡算起。

剛打開終端機時，你站在自己帳號的資料夾，例如 `/Users/amy`，叫做**家目錄（home directory）**，簡寫成 `~`。提示字元裡的 `~` 就是這個意思。

Finder 裡顯示的「桌面」「下載」，在終端機裡是英文名稱 `Desktop`、`Downloads`。所以要打 `cd Desktop`，不是 `cd 桌面`。

三個最常用的指令：

| 指令      | 意思                               | 英文                    |
| --------- | ---------------------------------- | ----------------------- |
| `pwd`     | 印出我現在在哪個資料夾             | print working directory |
| `ls`      | 列出這個資料夾裡有什麼             | list                    |
| `cd 名稱` | 進入某個資料夾；`cd ..` 回到上一層 | change directory        |

**跟著做**：在終端機裡一行一行打下面的指令，每打完一行按 <kbd>Enter</kbd>。`%` 開頭的是你要打的（`%` 本身不用打），其他行是電腦的回答：

```text
% pwd
/Users/amy
% cd Desktop
% pwd
/Users/amy/Desktop
% cd ..
% pwd
/Users/amy
```

`ls` 會列出你自己電腦上的檔案，每個人看到的都不一樣，也打打看。

幾個讓你打得更快的小技巧：

- **Tab 補完**：打 `cd Des` 再按 <kbd>Tab</kbd>，shell 會幫你補成 `cd Desktop`。
- **叫回上一個指令**：按 <kbd>↑</kbd> 會出現剛剛打過的指令，不用重打。
- **停下正在跑的程式**：按 <kbd>Ctrl</kbd>+<kbd>C</kbd>。之後執行課程網站時，就是用它結束。
- **清空畫面**：打 `clear`。

一個重要的提醒：終端機不會問「你確定嗎？」，用指令刪除的檔案也不會進垃圾桶。**看不懂的指令不要執行**，尤其是網路上陌生人叫你貼上的指令。這門課只會請你打課文裡解釋過的指令。

### 3. 安裝 Bun

CS 05 說過，Bun 是讓 TypeScript 在瀏覽器以外跑起來的執行環境，也是這門課的工具組。

**跟著做**：在終端機一行一行打下面兩行，每行按 <kbd>Enter</kbd>。第二行是 Bun 官方網站 bun.com 提供的安裝指令：

```bash
touch ~/.zshrc
curl -fsSL https://bun.com/install | bash
```

這兩行做了這些事：

- `touch ~/.zshrc`：確保家目錄裡有 zsh 的設定檔 `.zshrc`（檔名以 `.` 開頭，Finder 平常不顯示）。檔案不存在就建立一個空的；已經存在的話，內容不會改變。安裝程式要把 Bun 的位置寫進這個檔案，shell 才找得到 `bun`，但新的 Mac 預設沒有這個檔案。
- `curl` 從網址下載 Bun 官方的安裝程式。`-fsSL` 是四個選項合在一起：出錯時直接停下、不顯示下載進度、但仍然顯示錯誤訊息、網址搬家時跟著過去。
- 中間的 `|` 叫做**管線（pipe）**，把前一個程式的輸出交給下一個程式。這裡是把下載到的安裝程式交給 `bash`（另一種 shell）執行。安裝程式會把 Bun 放進你家目錄裡的 `.bun` 資料夾，並設定好讓 shell 找得到它。

裝完後，**把終端機整個關掉再重新打開**，讓 shell 讀到新的設定，然後打：

```bash
bun --version
```

看到 `1.4.5` 這種 1.4 開頭（或更新）的版本號，就裝好了。如果出現 `command not found: bun`，先確定終端機有整個關掉再打開。還是不行的話，往上看安裝時最後印出的訊息：如果有 `Manually add the directory to ~/.zshrc`，代表安裝時還沒有 `.zshrc`，先打 `touch ~/.zshrc`，再執行一次安裝指令。

補充：

- 「下載一段程式，直接交給 shell 執行」等於完全信任那個網址，所以只照官方網站的指令做。
- 已經在用 Homebrew 的人，也可以用 `brew install oven-sh/bun/bun` 安裝。
- Windows 請在 PowerShell 執行 `powershell -c "irm bun.sh/install.ps1|iex"`。

### 4. 編輯器：寫程式的文書軟體

寫文章用 Word，寫程式用**編輯器（editor）**。這門課推薦 VS Code（Visual Studio Code），免費，也是工程師最常用的編輯器之一。它和一般文書軟體不同的地方：

- 每一行有行號，錯誤訊息說「第 12 行」時，一眼就找得到。
- 程式會依照種類上不同的顏色，比較好讀。
- 寫 TypeScript 時，型別錯誤會直接用紅色波浪線標出來，不用等到執行。
- 裡面就有終端機可以用。

**跟著做：**

1. 到官方網站 code.visualstudio.com 下載並安裝 VS Code。
2. 打開 VS Code，從選單選 File（檔案）→ Open Folder…（開啟資料夾），選一個資料夾，例如桌面。左邊會出現那個資料夾的檔案樹。
   - 第一次打開一個資料夾時，VS Code 會問你是否信任這個資料夾裡檔案的作者。自己的資料夾和這門課的資料夾，都選「Yes, I trust the authors」（是，我信任作者）；選不信任的話，型別檢查等功能會被關掉。
   - macOS 也可能問你是否允許 VS Code 取用桌面，按「允許」。
3. 在左邊檔案樹上方，按「新增檔案」的圖示（一張紙加一個 +），輸入 `hello.txt`，按 <kbd>Enter</kbd>。右邊會打開這個空檔案。
4. 隨便打幾個字，按 <kbd>⌘</kbd>+<kbd>S</kbd> 存檔。檔名旁邊的小圓點消失，就是存好了。
5. 從選單選 Terminal（終端機）→ New Terminal（新增終端機），下方會出現一個終端機，已經站在你剛剛打開的資料夾裡。打 `ls`，會看到剛剛建立的 `hello.txt`。

之後的「本機學習模式」也能直接在瀏覽器裡寫練習。兩邊改的是同一份檔案，用哪一個都可以。

### 5. git：程式的存檔點

玩遊戲時，打到一個段落就存檔；打輸了，讀檔回到存檔點重來。寫程式也需要存檔點：改壞了能回到上一個能動的版本，也能看出「這三天到底改了什麼」。記錄檔案每一次修改的做法叫做**版本控制（version control）**，最多人用的工具叫做 **git**。幾乎每一家軟體公司都用 git，面試也常問。

git 的幾個名詞：

- **repository**（簡稱 repo，儲存庫）：一個交給 git 管理的資料夾，裡面除了檔案，還有完整的修改歷史。這門課本身就是一個 repo。
- **commit**（提交）：一個存檔點。記錄這次改了哪些檔案、誰改的，以及一句說明。
- **GitHub**：放 repo 的網站。把 repo 放上去，可以備份、分享、和別人一起寫。git 是工具，GitHub 是放 repo 的地方，兩者不一樣。
- **clone**（複製）：把一整個 repo，連同歷史，從 GitHub 下載到自己的電腦。
- **push**（推送）：把自己電腦上新的 commit 上傳到 GitHub；反過來，把 GitHub 上新的 commit 下載回來叫做 **pull**（拉取）。

建立一個存檔點要兩步：先用 `git add` 挑出「這次要存哪些改動」，放進**準備區（staging area）**；再用 `git commit` 真正建立存檔點。

> ▶ 插畫：[改好的檔案怎麼變成存檔點，上傳到 GitHub，再下載到另一台電腦](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/06-engineer-tools/#story-cs06-git-save-points)

```mermaid
flowchart LR
  E["改檔案<br/>在編輯器裡存檔"] -->|"git add：挑出要存的改動"| S["準備區<br/>這次要存的改動"]
  S -->|"git commit：建立存檔點"| H["自己電腦上的歷史<br/>一個接一個的存檔點"]
  H -->|"git push：上傳"| G["GitHub<br/>雲端上的 repo"]
  G -->|"git clone：下載整份"| N["另一台電腦"]
```

常用的指令：

| 指令                   | 做什麼                         |
| ---------------------- | ------------------------------ |
| `git status`           | 現在有哪些檔案改過、還沒存檔點 |
| `git add 檔名`         | 把這個檔案的改動放進準備區     |
| `git commit -m "說明"` | 建立存檔點，`-m` 後面是說明    |
| `git log --oneline`    | 一行一個，列出所有存檔點       |
| `git push`／`git pull` | 上傳／下載新的存檔點           |

**跟著做：第一次使用 git。**

1. 在終端機打 `git --version`。Mac 第一次執行 git 時，可能會跳出視窗，請你安裝「命令列開發者工具」：這是 Apple 提供的一包寫程式用的基本工具，git 就在裡面。按「安裝」，依網路速度可能要等十幾分鐘。裝好後再打一次，會看到 `git version 2.` 開頭的版本號。（Windows 沒有內建 git，要先到官方網站 git-scm.com 下載安裝。）
2. 告訴 git 你是誰，每個存檔點都會記下這兩項。把引號裡的字換成你自己的名字和 email；之後要用 GitHub 的話，用註冊 GitHub 的那個 email，還沒有帳號就先填常用的 email，之後隨時可以改：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的 email"
```

這門課的練習不要求你建立存檔點，但建議你每完成一天，就在課程資料夾裡用 `git add`、`git commit` 存一次。這是工程師每天都在做的事，越早習慣越好。

### 6. 打開這門課

最後一步：把課程放到你的電腦上，打開本機學習模式。

> ▶ 插畫：[從打開終端機到點開 Day 01 的五個指令](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/06-engineer-tools/#story-cs06-open-course)

```mermaid
flowchart TD
  A["打開終端機"] -->|"cd ~/Desktop"| B["站在桌面"]
  B -->|"git clone 課程網址"| C["桌面多了課程資料夾"]
  C -->|"cd ts-engineer-bootcamp"| D["站在課程資料夾裡"]
  D -->|"bun install"| E["下載課程用的檢查工具"]
  E -->|"bun run study"| F["瀏覽器打開學習模式"]
  F -->|"點 Day 01"| G["開始上課"]
```

**跟著做**：一行一行打，每行按 <kbd>Enter</kbd>，等它做完再打下一行：

```bash
cd ~/Desktop
git clone https://github.com/VincentLin0619/ts-engineer-bootcamp.git
cd ts-engineer-bootcamp
bun install
bun run study
```

每一行在做什麼：

1. `cd ~/Desktop`：走到桌面。課程會放在這裡。如果第 1 節的權限視窗還沒出現過，這時可能會跳出來，按「允許」。
2. `git clone …`：把整個課程 repo 下載下來，桌面會多一個 `ts-engineer-bootcamp` 資料夾。如果你的電腦上已經有這個資料夾，跳過這一行。
3. `cd ts-engineer-bootcamp`：走進課程資料夾。之後所有的指令都要在這裡打。
4. `bun install`：下載課程需要的檢查工具，例如型別資料和程式規範檢查工具。只要做一次。
5. `bun run study`：建置課程網站，啟動本機學習模式，並自動用瀏覽器打開。

瀏覽器打開後，點「Day 01」就可以開始了。終端機會印出一個 `http://127.0.0.1:4322/?token=` 開頭的網址；如果瀏覽器沒有自動打開，複製這個網址貼到瀏覽器。學習模式跑著的時候，終端機要一直開著；想結束時，回到終端機按 <kbd>Ctrl</kbd>+<kbd>C</kbd>。

下次上課只要三步：打開終端機、`cd ~/Desktop/ts-engineer-bootcamp`、`bun run study`。

只想先讀課文的話，不用裝任何東西，直接看[課程網站](https://vincentlin0619.github.io/ts-engineer-bootcamp/)也可以。要寫練習、跑測試，才需要這一節的步驟。

## 動手想一想

1. 你在 `/Users/amy`，依序打 `cd Desktop`、`cd ..`、`cd Downloads`，最後打 `pwd`，會印出什麼？
2. 終端機和 shell 差在哪裡？用點餐的比喻說說看。
3. 剛裝完 Bun，打 `bun --version` 卻出現 `command not found: bun`。最可能的原因是什麼？該怎麼做？
4. 你改了一個檔案，打了 `git add`，但還沒打 `git commit`。這時候存檔點建立了嗎？
5. 為什麼 `bun run study` 一定要在課程資料夾裡打？

### 答案

1. `/Users/amy/Downloads`。進入 Desktop，回到上一層 `/Users/amy`，再進入 Downloads。
2. 終端機是讓你打字的視窗，像點餐的櫃台；shell 是視窗裡聽懂指令、幫你執行的程式，像聽你點餐的店員。
3. 通常是終端機還沒讀到新的設定：把終端機整個關掉、重新打開，再試一次。還是不行，可能是安裝時家目錄裡還沒有 `.zshrc`，安裝程式沒辦法把 Bun 的位置寫進去；先打 `touch ~/.zshrc`，再執行一次安裝指令。
4. 還沒有。`git add` 只是把改動放進準備區，`git commit` 才會建立存檔點。
5. `bun run study` 要讀課程資料夾裡的設定，才知道 `study` 要做什麼。在別的資料夾打，Bun 找不到這個設定。

## 面試會怎麼問

**問：git 和 GitHub 差在哪裡？**

回答重點：git 是在自己電腦上做版本控制的工具；GitHub 是放 git repo 的網站，用來備份、分享和協作。沒有 GitHub 也能用 git。

**問：git 的 commit 和 push 差在哪裡？**

回答重點：commit 是在自己電腦上建立一個存檔點；push 是把這些存檔點上傳到 GitHub 這類遠端的 repo。只 commit 不 push，別人看不到你的修改。

**問：為什麼要用版本控制？**

回答重點：可以回到任何一個以前的版本、看出每次改了什麼、知道是誰改的，也讓很多人能同時修改同一份程式，再把修改合在一起。

## 到了 Rust

Rust 也有自己的安裝程式和工具組。安裝用官方的 `rustup`，安裝指令也是一行從官方網站複製的 `curl`。裝好後最常用的是 `cargo`，它在 Rust 裡的角色就像 Bun：`cargo run` 執行程式、`cargo test` 跑測試、`cargo build` 編譯（CS 05 的編譯）。VS Code 再裝上 Rust 的擴充套件，就能像 TypeScript 一樣，在寫程式時看到錯誤。這些等到 Rust 課再裝。

## 學術背景

終端機和 shell 來自 Unix（CS 04 的學術背景）。1971 年，Ken Thompson 替第一版 Unix 寫了它的第一個 shell；1979 年，貝爾實驗室的 Stephen Bourne 寫出 Bourne shell，成為之後幾十年的標準，今天 macOS 預設的 zsh 也屬於這個家族。Unix 有一個影響深遠的想法：每個小程式只做好一件事，再用管線 `|` 把它們接起來，就像這一課的 `curl … | bash`。2005 年，Linux 的作者 Linus Torvalds 為了管理 Linux 龐大的原始碼，寫出了 git；2008 年 GitHub 上線，讓 repo 可以放到網路上分享，今天是全世界最大的程式碼網站。

## 選讀

- MIT 的「The Missing Semester of Your CS Education」（英文，免費的影片與講義）：專門教學校課程不教、但工程師每天都要用的工具：shell、編輯器、git。
- 《Pro Git》（git 官方網站 git-scm.com 免費提供，有繁體中文版）：git 最完整的入門書，讀完前兩章就夠日常使用。

## 自我檢查清單

- [ ] 能說出終端機和 shell 的差別，並用 `pwd`、`ls`、`cd` 走到指定的資料夾。
- [ ] 打 `bun --version` 看得到版本號。
- [ ] 能用 VS Code 打開一個資料夾、改一個檔案並存檔。
- [ ] 能說出 repository、commit、push 各是什麼，以及 git 和 GitHub 的差別。
- [ ] 用 `bun run study` 打開了本機學習模式，看到 Day 01。

## 下一課

第 0 週結束了！你已經知道電腦怎麼存資料、怎麼判斷、怎麼執行程式，也裝好了工具。接下來是 [Day 01 — 環境、變數與基本型別](../../day-01-setup-variables-types/README.md)：你會寫下第一支 TypeScript 程式，用 `bun run` 執行、用 `bun check` 檢查型別，也就是 CS 05 那張圖的兩條路。
