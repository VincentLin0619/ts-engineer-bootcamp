// Run from the project root:
//   bun run day-14-calling-apis/examples/02-first-fetch.ts
//
// Calls the pretend weather API the way you would call a real one:
// address, headers, fetch, status code, body. Then the same request again
// without the key.
import { startWeatherApi } from "./weather-api/server.ts";

// The pretend API, with one key that this example invents for itself.
const DEMO_KEY = "demo-key";
const api = startWeatherApi({ port: 0, keys: { [DEMO_KEY]: "free" } });

// 1. The address: path plus query string.
const url = new URL("/weather", api.url);
url.searchParams.set("city", "台北");

// 2. The headers: who is asking.
const headers = new Headers();
headers.set("Authorization", `Bearer ${DEMO_KEY}`);

// 3. Send it and wait for the response.
const response = await fetch(url, { headers });
console.log("狀態碼：", response.status, response.statusText);
console.log("response.ok：", response.ok);
console.log("Content-Type：", response.headers.get("Content-Type"));

// 4. Read the body. It is `unknown` until it is checked.
const body: unknown = await response.json();
console.log("body：", body);

// 5. The same request without the key. fetch does NOT throw on 401.
const denied = await fetch(url);
console.log("沒帶 key：", denied.status, denied.ok);
console.log("body：", await denied.json());

await api.stop();
