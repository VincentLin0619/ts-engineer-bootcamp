# CS 20 — 網路

> 電腦科學副線｜建議在 Day 13 之後｜約 55 分鐘

Day 13 用 `curl -v` 看過 HTTP 的一問一答，不過那時 server 就在自己的電腦上，`*` 開頭的行也先跳過了。這一課把網址換成真的網站 `https://example.com`，看看 request 從你的電腦出發、到另一台電腦的路上發生了什麼：先查地址（DNS），再建立可靠的連線（TCP），再把內容上鎖（TLS），最後才送出 Day 13 那段 HTTP 文字。「在瀏覽器輸入網址、按下 Enter 之後發生什麼事」是面試的經典題，讀完這一課就答得出來。

## 學習目標

完成這一課後，你能夠：

- 依序說出打開一個網址時，DNS、TCP、TLS、HTTP 各在什麼時候出場、各負責什麼。
- 用寄包裹的比喻說出分層：每一層只管自己的事，往下一層包一層信封。
- 說出 DNS 怎麼把網域名稱換成 IP 位址、快取和 TTL 的作用，以及 IPv4 和 IPv6 差在哪裡。
- 說出 TCP 怎麼用序號與重送保證送到、照順序，以及什麼時候改用 UDP。
- 說出 HTTPS 的鎖頭保證了什麼，並算出 `Content-Length` 的位元組數。

## 觀念說明

### 1. 打開一個網址時發生什麼事

這一課用同一個比喻講網路：**寄包裹**。在網路上送一段資料，和寄一個包裹到別的城市很像，每個環節各有人負責：

| 寄包裹                           | 網路 | 負責什麼                                      |
| -------------------------------- | ---- | --------------------------------------------- |
| 查通訊錄，把店名換成地址         | DNS  | 把 `example.com` 這種名稱換成電腦的地址       |
| 地址與郵局轉運                   | IP   | 把資料一站一站送到那個地址                    |
| 掛號：保證送到、照順序、少了補寄 | TCP  | 讓資料完整、照順序地送到對方的程式            |
| 只有收件人打得開的上鎖箱子       | TLS  | 把內容加密，並證明對方真的是那個網站          |
| 信的內容                         | HTTP | Day 13 學過的 request 與 response，一段段文字 |

在瀏覽器打開 `https://example.com` 時，這幾位依序出場：

> ▶ 插畫：[打開 example.com：DNS、TCP、TLS 都準備好，才送出 HTTP](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/20-networking/#story-cs20-open-url)

```mermaid
sequenceDiagram
  participant B as 你的瀏覽器
  participant D as DNS 伺服器
  participant S as example.com 的 server
  B->>D: DNS：example.com 的地址是什麼？
  D-->>B: 一個 IP 位址
  B->>S: TCP：我想連線
  S-->>B: TCP：好，連上了
  B->>S: TLS：打招呼，請出示憑證
  S-->>B: TLS：憑證，並約好加密方式
  B->>S: HTTP request：GET /（已上鎖）
  S-->>B: HTTP response：200 OK 與網頁（已上鎖）
```

重點：

- 前六個箭頭都是「準備工作」，第七個箭頭才是 Day 13 那段 HTTP request。
- 正式傳資料之前，雙方先來回確認、講好規則的那幾個訊息，叫做**握手（handshake）**。TCP 與 TLS 的握手其實都不只一來一回，這裡先各畫成一來一回；TCP 的握手在第 5 節細看。
- 實線是送出，虛線是回覆，和 Day 13 的圖一樣。

用 `curl -v` 就能親眼看到這些步驟。加上 `--http1.1` 是請 curl 用 Day 13 那種文字格式（第 7 節會說明）：

```bash
curl -v --http1.1 https://example.com
```

下面是實際跑出來的結果，只留下重要的行，最後的網頁內容也省略了。你跑出來的 IP、版本號與 TLS 那幾行的寫法可能不一樣：example.com 可能換了主機，不同版本、不同作業系統的 curl 印法也不同。

```text
* Host example.com:443 was resolved.
* IPv4: 172.66.147.243, 104.20.23.154
* Connected to example.com (172.66.147.243) port 443
* (304) (OUT), TLS handshake, Client hello (1):
* (304) (IN), TLS handshake, Server hello (2):
* (304) (IN), TLS handshake, Certificate (11):
*  subject: CN=example.com
*  issuer: C=US; O=SSL Corporation; CN=Cloudflare TLS Issuing ECC CA 3
*  SSL certificate verify ok.
> GET / HTTP/1.1
> Host: example.com
>
< HTTP/1.1 200 OK
```

| 哪幾行                               | 在做什麼                                             | 第幾節 |
| ------------------------------------ | ---------------------------------------------------- | ------ |
| `was resolved`、`IPv4: …`            | DNS 查到了 example.com 的地址，而且有兩個            | 3      |
| `Connected to … port 443`            | 用 TCP 連到那個地址的 443 號 port                    | 4、5   |
| `TLS handshake`、`subject`、`issuer` | TLS 握手：對方出示憑證，curl 驗證通過（`verify ok`） | 6      |
| `>` 與 `<` 開頭的行                  | Day 13 學過的 HTTP request 與 response               | 7      |

### 2. 分層：一層包一層信封

寄包裹時，每個人只管自己那一段：寫信的人只管信的內容；掛號櫃台只管編號和簽收；郵局只看地址決定往哪裡轉運；送貨的機車只負責把包裹從這一站載到下一站。寫信的人不需要知道包裹走哪條路，機車騎士也不會拆開信來看。

網路也這樣切成幾層，叫做**分層（layering）**。每一層把上一層交來的東西當成「內容」，在外面套上自己的信封，信封上寫著這一層需要的資訊，這個信封叫做**標頭（header）**，和 HTTP 的標頭是同一個意思。對方收到後，從最外層一層一層拆開。

| 層       | 英文              | 寄包裹         | 代表            | 這一層看的「地址」 |
| -------- | ----------------- | -------------- | --------------- | ------------------ |
| 4 應用層 | application layer | 信的內容       | HTTP、DNS       | 網址、路徑         |
| 3 傳輸層 | transport layer   | 掛號（或平信） | TCP、UDP        | port               |
| 2 網路層 | network layer     | 地址與郵局轉運 | IP              | IP 位址            |
| 1 連結層 | link layer        | 機車送到下一站 | Wi-Fi、有線網路 | 網路卡的編號       |

TLS 夾在應用層和傳輸層之間：HTTP 的文字先鎖進箱子，再交給 TCP。

> ▶ 插畫：[HTTP 文字一層包一層信封送出去，對方從外層一層一層拆開](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/20-networking/#story-cs20-layering)

```mermaid
flowchart TD
  A["HTTP 文字<br/>GET / HTTP/1.1 …"] -->|"交給傳輸層<br/>套上 TCP 標頭"| B["TCP 標頭 + HTTP"]
  B -->|"交給網路層<br/>套上 IP 標頭"| C["IP 標頭 + TCP 標頭 + HTTP"]
  C -->|"交給連結層<br/>變成電波或電訊號"| D["從 Wi-Fi 送出去"]
  D -->|"經過一站一站<br/>到達對方"| E["從外層開始<br/>一層一層拆開"]
  E -->|"拆到最裡面"| F["server 讀到 HTTP 文字"]
```

為什麼要分層？因為每一層只靠下一層「幫我送到」的約定，不在乎它怎麼做。所以不管底下是 Wi-Fi、4G 還是網路線，HTTP 的寫法都一樣，一個字都不用改。這和 Day 10 的分層架構是同一個想法：每一層只和緊鄰的下一層說話，`TodoService` 只認得 `TodoRepository` 介面，換成 JSON 檔或 SQLite 都不用改它。

教科書上還有一套七層的 **OSI 模型**，把應用層和連結層再切細。面試聽到「第 7 層」「第 4 層」，用的就是 OSI 的編號：第 7 層是應用層，第 4 層是傳輸層，第 3 層是網路層。

### 3. DNS：查通訊錄

網路上的每台電腦都有一個地址，叫做 **IP 位址（IP address）**，例如 `172.66.147.243`。數字很難記，所以人用名稱，例如 `example.com`，這叫做**網域名稱（domain name）**。把名稱換成 IP 位址的系統叫做 **DNS（網域名稱系統，Domain Name System）**，就像寄包裹前先查通訊錄：你只記得店名，通訊錄告訴你它的地址。

查 DNS 的指令是 `dig`，macOS 內建，Linux 多半要另外安裝（Windows 用 `nslookup example.com`，印出來的格式不同）：

```bash
dig +nocmd +noall +answer example.com
```

```text
example.com.    52    IN    A    172.66.147.243
example.com.    52    IN    A    104.20.23.154
```

每一行是一筆**記錄（record）**，由左到右是：名稱、TTL（等一下說明）、`IN`（網際網路）、記錄類型、值。一個名稱可以有好幾筆記錄，curl 從中挑一個 IP 去連。常見的記錄類型有三種：

| 類型    | 意思                                       | 例子                                      |
| ------- | ------------------------------------------ | ----------------------------------------- |
| `A`     | 這個名稱的 IPv4 位址                       | `example.com` → `172.66.147.243`          |
| `AAAA`  | 這個名稱的 IPv6 位址                       | `example.com` → `2606:4700:10::6814:179a` |
| `CNAME` | 這個名稱是另一個名稱的別名，請改查那個名稱 | `www.tea.example` → `tea.example`         |

每次連線都去問 DNS 伺服器很慢，所以問過的答案會先記下來，下次直接用。CS 09 把 CPU 旁邊放常用資料的小記憶體叫做**快取（cache）**，這裡是同一個想法：把常用的答案放在拿得快的地方。但地址可能會變，答案不能永遠記著。每筆記錄都帶著一個 **TTL（time to live，存活時間）**，意思是「這個答案最多可以記幾秒」。上面那次查詢的 5 秒後再查一次，就能看到它在倒數（只留同一個 IP 那一行）：

```text
example.com.    47    IN    A    172.66.147.243
```

TTL 從 52 變成 47，代表回答的 DNS 伺服器沒有重新去查，而是從自己的快取拿出答案。倒數到 0 之後，它才會再去問一次。所以網站換了 IP 之後，舊的答案最久會被用到 TTL 結束。

> ▶ 插畫：[先看快取，沒有或過期了才問 DNS 伺服器](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/20-networking/#story-cs20-dns-cache)

```mermaid
flowchart TD
  A["要連 example.com"] -->|"先看快取"| B{"快取裡有<br/>而且 TTL 還沒到 0？"}
  B -->|"有"| C["直接用記住的 IP"]
  B -->|"沒有，或已經過期"| D["問 DNS 伺服器"]
  D -->|"拿到 IP 與 TTL"| E["存進快取"]
  E -->|"存好了"| C
  C -->|"拿著 IP"| F["開始連線"]
```

IP 位址有兩種版本。**IPv4** 用 32 個位元，寫成 4 個用 `.` 隔開的數字，每個數字是一個位元組，所以是 0 到 255（CS 01）。CS 01 說過 32 個位元大約有 43 億種組合（精確是 2³² = 4,294,967,296），比地球上的人口還少，每個人又不只一台手機或電腦，早就不夠分了。**IPv6** 改用 128 個位元，大約 3.4 × 10³⁸ 個，寫成 8 組、每組最多 4 位的十六進位數字（CS 01），用 `:` 隔開，連續好幾組 0 可以縮寫成 `::`，例如上面表格裡的 `2606:4700:10::6814:179a`。

有兩個特別的地址代表「我自己這台電腦」：IPv4 的 `127.0.0.1` 與 IPv6 的 `::1`。Day 13 的 `localhost` 就是它們的名稱。

### 4. IP 與路由：一站一站轉送

一段資料不會整個一起送，而是切成一小包一小包，叫做**封包（packet）**。在常見的網路上，一個封包大約最多 1,500 個位元組，所以一張 3 MB 的照片至少要切成 2,000 個封包。每個封包外面都有 IP 標頭，寫著寄件和收件的 IP 位址，就像每個箱子上都貼著寄件人和收件人。

封包怎麼找到路？台北寄到高雄的包裹，會先到台北的轉運中心，再到台中，再到高雄；每個轉運中心只看收件地址，決定「下一站送哪裡」，不必知道整條路。網路上負責轉送的機器叫做**路由器（router）**，家裡的 Wi-Fi 分享器就是一台。封包從你的電腦出發，經過家裡的路由器、網路業者的好幾台路由器，一站一站接力，這叫做**路由（routing）**。

這樣的轉送不保證任何事：

- **可能走不同的路**：同一段資料的封包，可能因為某條路塞車而分頭走，到達的順序就亂了。
- **可能遺失**：路由器太忙時，每個要轉送的封包都在一個佇列（CS 11）裡排隊；佇列滿了，新來的封包就直接被丟掉。

IP 只負責「盡量送」。要保證送到、照順序，是上一層 TCP 的事。

### 5. TCP 與 UDP：掛號與平信

**TCP（傳輸控制協定，Transmission Control Protocol）** 就像掛號，它在 IP 上面加了三件事：

1. **先建立連線**：開始傳資料之前，雙方先交換三個訊息確認彼此都在，叫做**三次握手（three-way handshake）**。就像寄掛號前，先和收件人確認一次：「我要寄了，你收得到嗎？」「收得到，你那邊準備好了嗎？」「好了，開始寄。」
2. **序號（sequence number）**：每一段資料都編號，收件的一方照號碼排好，亂序到達也沒關係；收到兩次的，丟掉多的那份。
3. **確認與重送**：收件的一方會回覆「我收到哪裡了」，叫做**確認（ACK，acknowledgement）**。傳送的一方等不到某一段的確認，就重送一次。

> ▶ 插畫：[TCP 三次握手，第 1 段遺失之後重送](https://vincentlin0619.github.io/ts-engineer-bootcamp/cs/20-networking/#story-cs20-tcp-retransmit)

```mermaid
sequenceDiagram
  participant C as 你的電腦
  participant S as server
  C->>S: SYN：我想連線
  S-->>C: SYN-ACK：好，我也準備好了
  C->>S: ACK：收到，開始吧
  C->>S: 第 0 段
  C-xS: 第 1 段（路上遺失）
  C->>S: 第 2 段
  S-->>C: ACK：第 0 段收到了，我在等第 1 段
  C->>S: 重送第 1 段
  S-->>C: ACK：全部收到了
```

真正的 TCP 序號算的是位元組，不是第幾段；這一課的圖和練習 2 簡化成「第幾個封包」，觀念一樣。

一台電腦上同時有很多程式在用網路：瀏覽器、Bun 的 server、遊戲。IP 位址只把資料送到這台電腦，要交給哪一支程式，由 **port（連接埠）** 決定，就像大樓地址後面的門牌號碼。port 是 16 個位元的數字，從 0 到 65,535。幾個常見的 port：HTTP 是 80，HTTPS 是 443（curl 印出的 `port 443`），DNS 是 53，Day 13 的 server 用的是 3000。Day 13 步驟 3 關掉 server 之後出現 `curl: (7) Failed to connect`，就是因為 3000 號 port 已經沒有程式在等，TCP 連線建立不起來。

**UDP（User Datagram Protocol）** 則像平信：不握手、不編號、不重送，丟出去就不管了。少了這些等待，它比較快。有些情況晚到的資料不如不要，就適合用 UDP：

| 比較       | TCP（掛號）            | UDP（平信）             |
| ---------- | ---------------------- | ----------------------- |
| 先建立連線 | 要，三次握手           | 不用                    |
| 保證送到   | 會重送                 | 不保證                  |
| 照順序     | 會依序號排好           | 不保證                  |
| 速度       | 比較慢                 | 比較快                  |
| 適合       | 網頁、API、檔案、email | 視訊通話、線上遊戲、DNS |

視訊通話時，0.5 秒前的畫面就算補送到了也沒用，不如直接播下一格；DNS 一問一答都很短，沒收到回覆再問一次就好。

### 6. TLS 與 HTTPS：上鎖的箱子

封包一路經過家裡的路由器、咖啡店的 Wi-Fi、好幾家業者的機器。沒加密的 HTTP 就像明信片：經手的人都看得到內容，甚至可以偷偷改掉。

**TLS（傳輸層安全性，Transport Layer Security）** 做兩件事：

- **加密（encryption）**：把內容鎖進只有你和 server 打得開的箱子。路上的人仍然看得到你連到哪個 IP 位址，以及你連到哪個網域（DNS 的查詢和 TLS 握手的開頭通常沒有上鎖），但網址的路徑、標頭、body 都看不到。
- **憑證（certificate）**：證明「你連到的真的是這個網站」。server 出示一張憑證，上面寫著網域名稱，並由一個**憑證機構（certificate authority，CA）** 簽名擔保；你的電腦內建一份信得過的憑證機構清單。有人架一個假的 Wi-Fi 冒充 example.com，也拿不出 example.com 的憑證。

第 1 節的 curl 輸出裡，`subject: CN=example.com` 是憑證上寫的名稱，`issuer` 是簽名的憑證機構，`SSL certificate verify ok.` 代表驗證通過。SSL 是 TLS 的舊名字，很多地方還沿用。

**HTTPS 就是放進 TLS 箱子裡的 HTTP**，預設用 443 號 port；沒加密的 `http://` 用 80 號。瀏覽器網址列的鎖頭代表這條連線有 TLS 保護（新版 Chrome 從 2023 年起改成一個調整設定的圖示，點開才看得到鎖頭，理由正是鎖頭常讓人誤以為網站安全）。但鎖頭只保證兩件事：路上沒人能偷看或竄改，以及你連到的就是網址列上那個網域。它**不保證網站是好人**：詐騙網站也申請得到憑證，所以還是要看清楚網域名稱有沒有拼錯。

### 7. HTTP 就是一段文字

走完 DNS、TCP、TLS，終於輪到 Day 13 的 HTTP。HTTP/1.1 的 request 和 response 都是文字，有兩個細節 Day 13 沒提到。

第一，每一行的結尾是 `\r\n` 兩個字元。Day 09 說過 `\n` 是換行字元；`\r` 是另一個看不見的字元，叫做歸位（carriage return），名稱來自打字機「把字車推回最左邊」的動作。HTTP 規定每一行都用 `\r\n` 結尾，標頭結束時再多一個空行，所以文字裡會出現 `\r\n\r\n`：

```ts
const request = "GET /hello HTTP/1.1\r\nHost: localhost:3000\r\n\r\n";
console.log(request.length);
console.log(request.split("\r\n"));
```

輸出：

```text
45
[ "GET /hello HTTP/1.1", "Host: localhost:3000", "", "" ]
```

切開後的第三個空字串是那個空行，第四個是空行後面的 body，這裡沒有 body，所以也是空的。

第二，對方要怎麼知道 body 到哪裡結束？靠 `Content-Length` 標頭，它寫著 body 有幾個**位元組**。再啟動一次 Day 13 的 `03-hello-server.ts`，用 `curl -v http://localhost:3000/hello` 看（只留重要的行）：

```text
* Connected to localhost (::1) port 3000
> GET /hello HTTP/1.1
>
< HTTP/1.1 200 OK
< Content-Type: application/json;charset=utf-8
< Content-Length: 30
<
{"message":"你好，HTTP！"}
```

第一行是 curl 用 IPv6 的 `::1`（我自己這台電腦）連到 3000 號 port；有些電腦會印出 IPv4 的 `127.0.0.1`，意思一樣。body `{"message":"你好，HTTP！"}` 只有 22 個字，`Content-Length` 卻是 30。原因是 CS 02 的 UTF-8：英文字母和符號一個字 1 個位元組，「你」「好」和全形的「，」「！」一個字 3 個位元組。18 個英文字母和符號，加上 4 × 3，剛好 30。

在程式裡算位元組數，要用 JavaScript 內建的類別 **`TextEncoder`**：它照 UTF-8 的規則把文字換成位元組。`new TextEncoder()` 建立一個（Day 08 的 `new`），`.encode(文字)` 回傳那串位元組，再用 `.length` 數有幾個：

```ts
const encoder = new TextEncoder();
console.log(encoder.encode("你好"));
console.log(encoder.encode("你好").length);

const body = '{"message":"你好，HTTP！"}';
console.log(body.length); // characters
console.log(encoder.encode(body).length); // bytes
```

輸出：

```text
Uint8Array(6) [ 228, 189, 160, 229, 165, 189 ]
6
22
30
```

`Uint8Array` 是「一串 0 到 255 的數字」，每個數字是一個位元組。這六個數字換成十六進位，就是 CS 02 寫的「你好」：`E4 BD A0 E5 A5 BD`。字串自己的 `.length` 數的是字數（一般的中文字算 1 個），不是位元組。

`Content-Length` 一定要算對：寫得比實際少，對方會把 body 切掉一截；寫得比實際多，對方會一直等那些永遠不會來的位元組，直到逾時或連線中斷。

最後說明第 1 節的 `--http1.1`。不加的話，curl 和 example.com 會改用 HTTP/2：它用二進位格式傳送同樣的方法、路徑、標頭與狀態碼，比較省空間，但觀念完全一樣。這門課的 server 與 Rust 課 R16 都用 HTTP/1.1 的文字格式。

## 這門課裡哪裡出現過

- **Day 13 觀念說明 4 的網址圖**：主機（host）就是要交給 DNS 查的名稱，port 就是第 5 節的 port，`localhost` 是 `127.0.0.1` 與 `::1`。
- **Day 13 觀念說明 8 與步驟 3 的 curl**：當時跳過的 `*` 開頭的行，就是第 1 節的 DNS、TCP 與 TLS；`curl: (7) Failed to connect` 是 TCP 連線建立不起來。
- **Day 13 練習 1 的 `parseRequestLine` 與 `headerValue`**：練習 3 擴大成拆開整段 request。
- **Day 10 的分層架構**：每一層只和緊鄰的下一層說話，和網路的分層是同一個想法。
- **CS 01、CS 02、CS 10、CS 11**：IP 位址的位元數與十六進位、`Content-Length` 的 UTF-8 位元組、練習用的 `Map` 與 `Set`、路由器裡排隊的佇列。

## 練習

練習檔在 `exercises/`。把每個函式裡的 `throw new Error(...)` 換成你的程式。

```bash
# 檢查你的答案：全部顯示 pass 就完成了
bun test cs/20
```

| 練習                                         | 內容                                         | 類型 |
| -------------------------------------------- | -------------------------------------------- | ---- |
| [`01-dns.ts`](exercises/01-dns.ts)           | 跟著 CNAME 查出 IP；加上快取                 | 必修 |
| [`02-packets.ts`](exercises/02-packets.ts)   | 切成封包；亂序、重複時組回訊息；找出要重送的 | 必修 |
| [`03-raw-http.ts`](exercises/03-raw-http.ts) | 拆開整段 HTTP request；寫出 response 文字    | 加練 |

卡住超過 15 分鐘再看 `solutions/` 裡的參考解答。看完後把解答關掉，自己重寫一次。

下面用中文列出每個練習檔要你寫什麼。檔案裡的英文註解講的是同一件事，另外附了輸入與輸出的例子。

### 練習 1：`01-dns.ts`（必修）

做一個迷你的 DNS 查詢，再加上快取。每筆 `DnsRecord` 說的是兩件事之一：`type` 是 `"A"` 時，`name` 的 IPv4 位址是 `value`；`type` 是 `"CNAME"` 時，`name` 是 `value` 的別名，要改查 `value`。題目裡 `.example` 結尾的網域，以及 `203.0.113.10` 這類位址，都是保留給教學範例用的，不會連到真的網站。

- **`resolve(records, name)`**：在 `records` 裡找出 `name` 的 IP 位址。每一步找出 `name` 等於「現在要查的名稱」的那筆記錄（同一個名稱有好幾筆時，用陣列裡的第一筆）。找不到記錄時丟出 `Error`，訊息是「找不到網域：」加上當時正在查的名稱，例如 `找不到網域：gone.example`。找到 A 記錄就回傳它的 `value`；找到 CNAME 記錄就接著查它的 `value`。最多跟著 5 筆 CNAME 走：遇到第 6 筆 CNAME 時停下來，丟出 `Error`，訊息是「CNAME 跳轉超過 5 次：」加上一開始要查的名稱（互相指來指去、繞成圈的記錄會停在這裡）。提示：用一個 `let` 變數記住現在要查的名稱，再數已經跟著走了幾筆 CNAME。`records.find(...)` 找不到時回傳 `undefined`，先用 `if` 檢查。
- **`createCache()`**：回傳一個新的、空的快取。快取的型別 `DnsCache` 是一個 `Map`，key 是被問的名稱，value 是它的 IP。
- **`resolveWithCache(cache, records, name)`**：先看快取再查，這個函式會改動傳進來的快取。`name` 在快取裡時，回傳 `{ ip: 快取裡的 IP, fromCache: true }`，完全不看 `records`（就算 `records` 已經變了）。不在快取裡時，用 `resolve` 查出 IP，以 `name` 為 key 存進快取，回傳 `{ ip, fromCache: false }`；只存 `name` 本身，不存中間經過的 CNAME 名稱。`resolve` 丟出錯誤時，讓錯誤直接丟出去，快取什麼都不存。`cache.get(name)` 在 `name` 不在快取裡時回傳 `undefined`，先用 `if` 檢查。

### 練習 2：`02-packets.ts`（必修）

把訊息切成封包，再組回來。每個封包帶著自己的編號 `seq`（從 0 開始）和訊息的一段。封包可能亂序到達、到達兩次，或根本沒到。

- **`splitIntoPackets(message, size)`**：依序把 `message` 每 `size` 個字切成一段，最後一段可以比較短。第一個封包的 `seq` 是 0，下一個是 1，依此類推。空的訊息回傳空陣列。`size` 是整數；小於 1 時丟出 `new Error("每個封包至少要有 1 個字")`。`message.slice(start, end)` 會複製從 `start` 到 `end` 之前的字（`end` 超過最後一個字也沒關係）。
- **`reassemble(packets)`**：用 `packets` 組回原本的訊息。`packets` 可能是亂序的，也可能有同一個封包出現兩次（同樣的 `seq`、同樣的 `data`）。每個 `seq` 只用一次，從 0 一直到 `packets` 裡最大的 `seq`。這個範圍裡少了某個 `seq` 時，丟出 `Error`，訊息是「缺少第 N 號封包」，N 是最小的缺號，例如 `缺少第 1 號封包`。沒有任何封包時回傳 `""`。不可以改動傳進來的陣列。提示：一種做法是用 `Map` 從 `seq` 對到 `data`（重複的封包只是把同一個 key 再設一次）；`map.get(seq)` 在那個 `seq` 沒到時回傳 `undefined`。
- **`missingSeqs(packets, total)`**：傳送的一方送了 `total` 個封包，`seq` 是 0 到 `total - 1`。由小到大回傳 `packets` 裡沒有的 `seq`，讓對方重送。`packets` 的順序與重複都不影響答案。全部都到了時回傳 `[]`。不可以改動傳進來的陣列。提示：把收到的 `seq` 放進一個 `Set`，就能很快知道某個 `seq` 有沒有到。

### 練習 3：`03-raw-http.ts`（加練）

用第 7 節學到的：HTTP 的每一行都用 `\r\n`（兩個字元）結尾；一個空行，也就是文字裡的 `\r\n\r\n`，代表標頭結束，後面的全部都是 body。

- **`parseRequest(text)`**：拆開一整段 request 文字，回傳 `{ method, path, headers, body }`。第一步，用 `indexOf` 找出第一個 `\r\n\r\n`，找不到時丟出 `new Error("找不到標頭結束的空行")`；它前面是 request 行與標頭，它後面全部都是 body（可能是 `""`，也可能自己含有 `\r\n`）。第二步，前面那部分用 `.split("\r\n")` 切開；第一行是 request 行，必須剛好是用一個空格隔開的三段（方法、路徑、版本），否則丟出 `new Error("不是合法的 request 行")`；`path` 就是第二段，原封不動。第三步，其他每一行都是一個標頭 `"Name: value"`，只在第一個 `:` 切開，存進 `headers` 這個 `Map`：名稱轉成小寫（`.toLowerCase()`），值去掉前後的空白（`.trim()`）。沒有 `:` 的行丟出 `Error`，訊息是「不是合法的標頭：」加上那一行。用索引取出的值型別會多一個 `undefined`，先用 `if` 檢查。
- **`buildResponse(status, reason, body)`**：寫出一整段 response 文字，每一行都用 `\r\n` 結尾：第一行是 `HTTP/1.1 <status> <reason>`，接著是 `Content-Type: text/plain; charset=utf-8`，再來是 `Content-Length: <body 用 UTF-8 存是幾個位元組>`，然後是一個空行，最後是 body。`Content-Length` 算的是位元組，不是字數：用 `new TextEncoder().encode(body).length`。

### 延伸挑戰（加練）

1. 替練習 1 的快取加上 TTL：每筆記錄多一個 `ttl`（秒），`resolveWithCache` 多收一個參數 `now`（現在是第幾秒），過期的答案要重新查。想一想：網站換了 IP 之後，舊的答案最久會被用多久？
2. 在終端機執行 `traceroute example.com`（Windows 是 `tracert example.com`），看看封包經過哪些路由器。每一行是一站；不肯回應的路由器會顯示 `*`。
3. 練習 3 拆開 request 之後，用 `content-length` 標頭檢查 body 的位元組數對不對。如果標頭寫的比較大，代表什麼？

## 面試會怎麼問

**問：在瀏覽器輸入網址、按下 Enter 之後，發生了什麼事？**

回答重點：先用 DNS 把網域名稱換成 IP 位址，有快取就直接用；接著用 TCP 三次握手連到那個 IP 的 443 號 port；然後 TLS 握手，驗證憑證、約好加密方式；最後送出 HTTP request，server 回 response，瀏覽器再把網頁畫出來。

**問：TCP 和 UDP 差在哪裡？各舉一個用途。**

回答重點：TCP 要先三次握手建立連線，用序號與確認保證資料送到、照順序，少了會重送，適合網頁、API、檔案傳輸；UDP 不建立連線也不保證送到，但比較快，適合視訊通話、線上遊戲與 DNS 查詢。

**問：HTTPS 比 HTTP 多了什麼？網址列的鎖頭代表什麼？**

回答重點：HTTPS 是把 HTTP 放進 TLS 裡傳。TLS 把內容加密，路上的人看不到也改不了，但仍看得到你連到哪個網域；憑證由憑證機構簽名，證明你連到的就是那個網域。鎖頭不代表網站可信，詐騙網站也可以有憑證。

## 到了 Rust

Rust 課的 R16 不用任何框架，直接用 Rust 標準函式庫的 `std::net::TcpListener` 寫一個 HTTP server：在一個 port 上等 TCP 連線，讀進來的是一串位元組，轉成文字後就是第 7 節那段 HTTP request；回應也是自己把文字拼起來寫回去。這是 Rust 的寫法，Rust 課會再教：

```rust
use std::io::{Read, Write};
use std::net::TcpListener;

fn main() {
    let listener = TcpListener::bind("127.0.0.1:3000").unwrap();
    for stream in listener.incoming() {
        let mut stream = stream.unwrap();
        let mut buffer = [0u8; 1024];
        let size = stream.read(&mut buffer).unwrap();
        println!("{}", String::from_utf8_lossy(&buffer[..size]));

        let body = "你好";
        let response = format!(
            "HTTP/1.1 200 OK\r\nContent-Length: {}\r\n\r\n{}",
            body.len(),
            body
        );
        stream.write_all(response.as_bytes()).unwrap();
    }
}
```

- 讀進來的 `buffer` 是 `u8` 的陣列，`u8` 就是一個位元組（CS 01）。網路上傳的永遠是位元組，要不要當成文字讀，由你決定。
- CS 02 說過，Rust 問「中」的長度會回答 3，因為它算的是 UTF-8 位元組數。所以這裡的 `body.len()` 是 6，直接就是正確的 `Content-Length`，不需要 `TextEncoder`。
- 同一個 `std::net` 裡還有 `UdpSocket`（UDP）與 `Ipv4Addr`（由 4 個 `u8` 組成的 IPv4 位址）。

## 學術背景

1969 年，美國國防部 ARPA 資助的 ARPANET 開始運作。10 月 29 日，加州大學洛杉磯分校（UCLA）的電腦第一次傳訊息給史丹佛研究院（SRI）的電腦，本來要登入（login），送到 `lo` 兩個字母，系統就當機了。要讓不同的網路互相連起來，需要一套共同的規則：1974 年 5 月，Vint Cerf 與 Bob Kahn 發表論文〈A Protocol for Packet Network Intercommunication〉，提出 TCP 的設計；1978 年，Cerf 和同事把它拆成兩層，TCP 負責可靠地送到，IP 負責地址與轉送，就是第 2 節的分層。兩人後來因為這些設計得到 2004 年的圖靈獎。1983 年 1 月 1 日，ARPANET 全面改用 TCP/IP，常被當成今天網際網路的起點。同一年 11 月，Paul Mockapetris 發表 RFC 882 與 RFC 883，提出 DNS：在這之前，所有主機的名稱都記在一個叫 HOSTS.TXT 的中央檔案裡，大到快管不動了。1989 年 3 月，在歐洲核子研究組織（CERN）工作的 Tim Berners-Lee 提出一份資訊管理的提案，構想用超連結把文件連在一起；1990 年他把它命名為 World Wide Web，並在年底做出了第一個網頁伺服器與瀏覽器。HTTP 就是和全球資訊網一起誕生的。

## 選讀

- Julia Evans，《Networking! ACK!》（英文，免費的電子漫畫小冊）：用手繪漫畫講封包怎麼組成、下載一張圖片要經過 DNS、TCP、TLS、HTTP 哪些步驟，以及分層與 port，和這一課的範圍幾乎一樣。
- MDN，〈How the web works〉（英文）：一頁短文，從 client 與 server 講到 DNS、封包與 HTTP，適合讀完這一課後當作複習。

## 自我檢查清單

- [ ] 能依序說出打開 `https://example.com` 時，DNS、TCP、TLS、HTTP 各做了什麼，並在 `curl -v` 的輸出裡指出它們。
- [ ] 能用寄包裹的比喻說出四層各管什麼，以及為什麼不管底下是 Wi-Fi 還是 4G，HTTP 的寫法都一樣。
- [ ] 能說出 A、AAAA、CNAME 記錄與 TTL 的意思，以及 IPv4 和 IPv6 各用幾個位元。
- [ ] 能說出 TCP 的三次握手、序號與重送在做什麼，以及哪些情況適合 UDP。
- [ ] 能說出 HTTPS 的鎖頭保證了什麼、不保證什麼。
- [ ] 能用 `TextEncoder` 算出 `Content-Length`，並說出為什麼不能用字串的 `.length`。
- [ ] `bun test cs/20` 全部通過。

## 下一課

[Day 14 — 呼叫 API：用 fetch 當 client](../../day-14-calling-apis/README.md)：Day 14 的 `fetch` 會替你做完這一課的每一步：查 DNS、建立 TCP 連線、TLS 握手、送出 HTTP 文字；它說的「連不上 server」，就是這一課的 DNS 查不到或 TCP 連不上。副線的下一課是 CS 21 代數資料型別，建議在 Day 17 之後讀。
