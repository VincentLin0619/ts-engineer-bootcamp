# 名詞表

課程裡教過的名詞，每個都附一句白話的解釋，以及第一次出現的課。忘記意思的時候回來查，想知道更多就點連結回到那一課。

依主題分組，組內照課程裡出現的順序排列。

## 電腦的組成與歷史

- **輸入（input）**：把外面的資料交給電腦，例如按鍵盤、刷卡、拍照。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **處理（processing）**：電腦照著程式的步驟計算。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **儲存（storage）**：把資料留下來，之後還能拿出來用。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **輸出（output）**：把結果交給人或其他機器，例如顯示畫面、播放聲音。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **程式（program）**：事先寫好、讓電腦照著做的一連串步驟。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **電晶體（transistor）**：用電控制的微小開關，現在的晶片由上百億個電晶體組成。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **圖靈機（Turing machine）**：圖靈想像的最簡單計算機器，只有紙帶、讀寫頭和規則表。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **圖靈完備（Turing complete）**：能模擬圖靈機，代表能做任何照步驟算得出來的事。主流程式語言都是。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **停機問題（halting problem）**：判斷任意一個程式會不會永遠停不下來。已經證明沒有任何程式能做到。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **馮紐曼架構（von Neumann architecture）**：程式和資料都放在記憶體裡，由 CPU 反覆拿指令、執行的電腦設計。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **CPU（中央處理器，central processing unit）**：電腦裡照著指令做計算的晶片。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **記憶體（memory，也叫 RAM）**：放正在使用的程式和資料。速度快，但斷電後內容會消失。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)
- **儲存裝置（storage device，例如 SSD、硬碟）**：長期存放檔案，斷電也不會消失，但比記憶體慢。首次出現：[CS 00](cs/00-where-computers-come-from/README.md)

## 資料的表示

- **位元（bit）**：電腦裡最小的資料單位，只有 0 和 1 兩種狀態，就像一個開關。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **十進位（decimal）**：平常用的數字寫法，每一位是 0 到 9，往左一位就乘以 10。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **二進位（binary）**：只用 0 和 1 的數字寫法，往左一位就乘以 2。程式裡寫成 `0b1101`。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **演算法（algorithm）**：一套照著做就一定能得到答案的步驟。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **位元組（byte）**：8 個位元一組，有 256 種組合，是檔案大小的基本單位。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **KB、MB、GB、TB**：容量單位，每 1,000 倍換一個。以 1,024 倍計算時寫成 KiB、MiB、GiB、TiB。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **Mbps（bits per second）**：網路速度單位，每秒傳送多少百萬個位元。除以 8 就是每秒多少 MB。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **十六進位（hexadecimal）**：每一位有 16 種（0–9、A–F）的數字寫法，一位剛好等於 4 個位元。程式裡寫成 `0xFF`。首次出現：[CS 01](cs/01-zeros-and-ones/README.md)
- **溢位（overflow）**：計算結果超出能存的範圍，多出來的位元被丟掉，數字變成錯的。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **二補數（two's complement）**：電腦表示負數的方法：把每一位對調再加 1，加法電路不用改就能算負數。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **浮點數（floating-point number）**：電腦存小數的方式，像科學記號。很多小數只能存成近似值，所以 `0.1 + 0.2` 會有誤差。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **字元編碼（character encoding）**：替每個字發編號，並規定編號怎麼存成位元組的一套規則。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **ASCII**：1963 年制定的編碼，只有 128 個字（英文字母、數字、標點），例如 `A` 是 65。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **Big5**：台灣早期常用的中文編碼，一個中文字 2 個位元組。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **Unicode**：替全世界所有文字和表情符號各發一個編號的對照表，例如「中」是 `U+4E2D`。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **碼位（code point）**：一個字在 Unicode 裡的編號，寫成 `U+` 加十六進位。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **UTF-8**：把 Unicode 編號存成位元組的規則，英文 1 個位元組、中文通常 3 個。現在的檔案和網頁大多用它。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **亂碼**：存檔和讀檔用了不同的編碼，讀出來變成不相干的字。首次出現：[CS 02](cs/02-numbers-and-text/README.md)
- **型別（type）**：告訴電腦「這串位元要用什麼規則讀」，例如數字、文字、是或否。首次出現：[CS 02](cs/02-numbers-and-text/README.md)

## 邏輯

- **布林值（Boolean）**：只有真（true）和假（false）兩種值，對應位元的 1 和 0。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **真值表（truth table）**：把所有輸入的組合和對應的結果，列成一張表。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **AND（而且）**：兩個條件都是真，結果才是真。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **OR（或者）**：至少一個條件是真，結果就是真。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **NOT（不是）**：把真變成假、假變成真。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **短路求值（short-circuit evaluation）**：結果已經確定時，後面的條件就不再檢查。例如 AND 遇到第一個假就停。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **邏輯閘（logic gate）**：用電晶體做成的小電路，負責 AND、OR、NOT 這類判斷。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **XOR（互斥或，exclusive or）**：兩個輸入剛好一個是真，結果才是真；兩個一樣就是假。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **半加器（half adder）**：用一個 XOR 閘和一個 AND 閘做成的電路，把兩個位元相加，得到這一位和進位。首次出現：[CS 03](cs/03-boolean-logic/README.md)
- **De Morgan 定律（De Morgan's laws）**：「不是（A 而且 B）」等於「不是 A，或者不是 B」；「不是（A 或者 B）」等於「不是 A，而且不是 B」。首次出現：[CS 03](cs/03-boolean-logic/README.md)

## 電腦怎麼執行程式

- **指令（instruction）**：CPU 一次做的一個很小的動作，例如讀出一個數字、把兩個數字相加。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **暫存器（register）**：CPU 裡面少數幾個很小、很快的格子。CPU 要先把數字放進這裡才能計算。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **記憶體位址（memory address）**：記憶體每一格的編號，一格放一個位元組，常用十六進位寫，例如 `0x1000`。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **程式計數器（program counter）**：CPU 裡的書籤，記住下一個要執行的指令在哪個位址。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **跳轉指令（jump instruction）**：把程式計數器移到別的位址的指令。往前跳是判斷，往回跳是重複。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **核心（core）**：CPU 裡能各自執行指令的單位。一顆 CPU 通常有好幾個核心。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **作業系統（operating system，OS）**：管理整台電腦的程式：安排誰用 CPU、分配記憶體、管理檔案和裝置。例如 macOS、Windows。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **行程（process）**：正在執行的程式。作業系統替每個行程劃出自己的記憶體，彼此看不到。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **執行緒（thread）**：一個行程裡同時進行的一條工作。一個行程可以有好幾條。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **檔案系統（file system）**：作業系統用資料夾一層一層整理檔案的方式。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **根目錄（root directory）**：檔案系統最上層的資料夾，macOS 寫成 `/`。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **路徑（path）**：走到一個檔案的路線，資料夾之間用 `/` 隔開，例如 `/Users/amy/Desktop/notes.txt`。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **絕對路徑（absolute path）**：從根目錄開始寫的路徑。不管現在在哪裡，都指向同一個檔案。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **相對路徑（relative path）**：從目前所在的資料夾開始算的路徑。`.` 是這一層，`..` 是上一層。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)
- **副檔名（file extension）**：檔名最後的 `.txt`、`.md`、`.ts`，說明這是哪一種檔案。首次出現：[CS 04](cs/04-how-computers-run-programs/README.md)

## 程式語言

- **程式語言（programming language）**：人用來寫程式的語言，有嚴格的寫法規則，最後會被翻譯成 CPU 的指令。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **機器碼（machine code）**：CPU 直接看得懂的指令，是一串 0 和 1。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **指令集（instruction set）**：一種 CPU 看得懂的全部指令。不同的 CPU 指令集不同，例如 x86-64 和 ARM。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **組合語言（assembly language）**：替每個機器碼指令取一個英文短名稱的寫法，一行對應一個指令。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **高階語言（high-level language）**：接近人類寫法、不用管暫存器和位址的程式語言，例如 TypeScript、Rust。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **原始碼（source code）**：人用程式語言寫出來的程式文字。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **編譯（compile）**：在執行之前，把整份原始碼翻譯成機器碼。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **編譯器（compiler）**：負責編譯的程式。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **直譯（interpret）**：執行時讀一句、翻一句、做一句。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **直譯器（interpreter）**：負責直譯的程式。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **即時編譯（just-in-time compilation，JIT）**：一邊執行，一邊把常用的部分編譯成機器碼，兼顧開始得快和跑得快。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **動態型別（dynamic typing）**：程式跑到那一行才檢查型別，例如 JavaScript。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **靜態型別（static typing）**：執行之前就檢查整份程式的型別，例如 TypeScript、Rust。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **NaN（Not a Number）**：JavaScript 算不出數字時得到的特殊值，意思是「不是數字」。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **執行環境（runtime）**：讓程式跑起來需要的那套軟體，例如讓 JavaScript 在瀏覽器以外執行的 Bun。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)
- **垃圾回收（garbage collection）**：執行環境每隔一段時間自動清掉沒人再用的記憶體。JavaScript 有，Rust 沒有。首次出現：[CS 05](cs/05-what-is-a-programming-language/README.md)

## 工程師的工具

- **圖形介面（graphical user interface，GUI）**：用滑鼠點按鈕、拖檔案來操作電腦的方式。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **終端機（terminal）**：用打字輸入指令來操作電腦的 App。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **提示字元（prompt）**：終端機裡表示「準備好了，請打指令」的那一行，macOS 以 `%` 結尾。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **shell**：終端機裡聽懂你打的指令、幫你執行程式的程式。macOS 預設的是 zsh。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **參數（argument）**：接在指令後面、說明要處理什麼的文字，例如 `cd Desktop` 的 `Desktop`。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **選項（option）**：以 `-` 開頭、改變指令做法的參數，例如 `ls -l` 的 `-l`。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **目前所在的資料夾（working directory）**：終端機現在「站在」的資料夾，相對路徑從這裡算起。用 `pwd` 可以印出來。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **家目錄（home directory）**：你的帳號自己的資料夾，例如 `/Users/amy`，簡寫成 `~`。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **管線（pipe）**：`|` 符號，把前一個程式的輸出交給下一個程式。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **編輯器（editor）**：寫程式用的文書軟體，例如 VS Code。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **版本控制（version control）**：記錄檔案的每一次修改，隨時可以回到以前的版本。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **git**：最多人用的版本控制工具。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **repository（repo，儲存庫）**：交給 git 管理的資料夾，裡面有完整的修改歷史。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **commit（提交）**：一個存檔點，記錄這次改了哪些檔案、誰改的，以及一句說明。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **準備區（staging area）**：`git add` 之後、`git commit` 之前，放「這次要存的改動」的地方。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **GitHub**：放 git repo 的網站，用來備份、分享和一起寫程式。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **clone（複製）**：把一整個 repo 連同歷史，從 GitHub 下載到自己的電腦。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **push（推送）**：把自己電腦上新的 commit 上傳到 GitHub。首次出現：[CS 06](cs/06-engineer-tools/README.md)
- **pull（拉取）**：把 GitHub 上新的 commit 下載到自己的電腦。首次出現：[CS 06](cs/06-engineer-tools/README.md)
