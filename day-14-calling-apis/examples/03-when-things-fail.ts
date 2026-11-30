// Run from the project root:
//   bun run day-14-calling-apis/examples/03-when-things-fail.ts
//
// Six ways a call can fail. Four of them still bring back a response with
// an error status. Two bring back no response at all, and fetch throws.
import { startWeatherApi } from "./weather-api/server.ts";

const FREE_KEY = "free-key";

// Sends one request and prints what came back, or why nothing came back.
async function show(
  label: string,
  request: () => Promise<Response>,
): Promise<void> {
  try {
    const response = await request();
    const body: unknown = await response.json();
    console.log(`${label} -> ${response.status}`, body);
  } catch (error) {
    // fetch only throws when no response arrived at all.
    const name = error instanceof Error ? error.name : "未知的錯誤";
    console.log(`${label} -> 沒有收到 response（${name}）`);
  }
}

function withKey(key: string): Headers {
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${key}`);
  return headers;
}

const api = startWeatherApi({
  port: 0,
  keys: { [FREE_KEY]: "free" },
  rateLimit: 4,
});
const weather = (city: string): URL => {
  const url = new URL("/weather", api.url);
  url.searchParams.set("city", city);
  return url;
};

console.log("=== 有收到 response，但狀態碼是錯誤 ===");
// Every request with a valid key counts toward the limit, even when it
// fails with 403 or 404. A request without a key is rejected before that.
await show("沒帶 key", () => fetch(weather("台北")));
await show("免費方案用付費功能", () =>
  fetch(new URL("/forecast?city=台北", api.url), {
    headers: withKey(FREE_KEY),
  }),
);
await show("找不到城市", () =>
  fetch(weather("火星"), { headers: withKey(FREE_KEY) }),
);
await show("free-key 的第 3 次呼叫", () =>
  fetch(weather("台北"), { headers: withKey(FREE_KEY) }),
);
await show("free-key 的第 4 次呼叫", () =>
  fetch(weather("台北"), { headers: withKey(FREE_KEY) }),
);
await show("free-key 的第 5 次呼叫（上限 4 次）", () =>
  fetch(weather("台北"), { headers: withKey(FREE_KEY) }),
);

console.log("=== 沒有收到 response，fetch 直接 throw ===");
// A server that is already closed: nobody answers on that port.
const closed = startWeatherApi({ port: 0, keys: {} });
const closedUrl = closed.url;
await closed.stop(true);
await show("連不上 server", () => fetch(closedUrl));

// A server that answers after 300 ms, and a client that waits only 50 ms.
const slow = startWeatherApi({
  port: 0,
  keys: { [FREE_KEY]: "free" },
  delayMs: 300,
});
await show("等太久", () =>
  fetch(new URL("/weather?city=台北", slow.url), {
    headers: withKey(FREE_KEY),
    signal: AbortSignal.timeout(50),
  }),
);

await slow.stop(true);
await api.stop(true);
