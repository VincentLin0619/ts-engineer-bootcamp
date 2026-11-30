// Run from the project root:
//   bun test day-14-calling-apis/examples/weather-api
//
// Pins down every behaviour the README's API documentation promises.
import { afterEach, describe, expect, test } from "bun:test";
import { startWeatherApi, type WeatherApiOptions } from "./server.ts";

const KEYS = { "free-key": "free", "pro-key": "pro" } as const;

let server: Bun.Server<undefined> | undefined;

afterEach(async () => {
  await server?.stop(true);
  server = undefined;
});

function start(options: Partial<WeatherApiOptions> = {}): URL {
  server = startWeatherApi({ port: 0, keys: KEYS, ...options });
  return server.url;
}

function get(base: URL, path: string, key?: string): Promise<Response> {
  const headers = new Headers();
  if (key !== undefined) {
    headers.set("Authorization", `Bearer ${key}`);
  }
  return fetch(new URL(path, base), { headers });
}

describe("GET /weather", () => {
  test("帶正確的 key 查得到的城市，回 200 與天氣", async () => {
    const response = await get(start(), "/weather?city=台北", "free-key");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      city: "台北",
      temperatureC: 26,
      condition: "多雲",
    });
  });

  test("城市名稱有空格也查得到", async () => {
    const url = new URL("/weather", start());
    url.searchParams.set("city", "New York");
    const response = await get(url, url.pathname + url.search, "free-key");

    expect(await response.json()).toMatchObject({ city: "New York" });
  });

  test("沒帶 key 回 401", async () => {
    const response = await get(start(), "/weather?city=台北");

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: expect.any(String) });
  });

  test("key 不正確回 401", async () => {
    const response = await get(start(), "/weather?city=台北", "wrong");

    expect(response.status).toBe(401);
  });

  test("沒有 city 參數回 400", async () => {
    const response = await get(start(), "/weather", "free-key");

    expect(response.status).toBe(400);
  });

  test("找不到城市回 404", async () => {
    const response = await get(start(), "/weather?city=火星", "free-key");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "找不到城市：火星" });
  });
});

describe("GET /forecast", () => {
  test("pro 方案回 200 與三天的預報", async () => {
    const response = await get(start(), "/forecast?city=高雄", "pro-key");

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      city: "高雄",
      days: [{ day: 1 }, { day: 2 }, { day: 3 }],
    });
  });

  test("free 方案回 403", async () => {
    const response = await get(start(), "/forecast?city=高雄", "free-key");

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: expect.any(String) });
  });
});

describe("GET /cities", () => {
  test("一頁 3 個城市，nextPage 指向下一頁", async () => {
    const base = start();
    const first = await (await get(base, "/cities", "free-key")).json();
    const second = await (await get(base, "/cities?page=2", "free-key")).json();
    const third = await (await get(base, "/cities?page=3", "free-key")).json();

    expect(first).toEqual({ cities: ["台北", "台中", "台南"], nextPage: 2 });
    expect(second).toEqual({
      cities: ["高雄", "花蓮", "New York"],
      nextPage: 3,
    });
    expect(third).toEqual({ cities: ["Tokyo"], nextPage: null });
  });

  test("page 不是正整數回 400", async () => {
    const response = await get(start(), "/cities?page=0", "free-key");

    expect(response.status).toBe(400);
  });
});

describe("速率限制與延遲", () => {
  test("同一個 key 在 60 秒內超過 rateLimit 次就回 429", async () => {
    let now = 1_000_000;
    const base = start({ rateLimit: 2, now: () => now });

    expect((await get(base, "/weather?city=台北", "free-key")).status).toBe(
      200,
    );
    expect((await get(base, "/weather?city=台北", "free-key")).status).toBe(
      200,
    );
    const limited = await get(base, "/weather?city=台北", "free-key");
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBe("60");

    // Another key has its own count.
    expect((await get(base, "/weather?city=台北", "pro-key")).status).toBe(200);

    // 60 seconds later the window has moved on.
    now += 60_000;
    expect((await get(base, "/weather?city=台北", "free-key")).status).toBe(
      200,
    );
  });

  test("delayMs 讓每個回應都延遲", async () => {
    const base = start({ delayMs: 120 });
    const started = performance.now();

    await get(base, "/weather?city=台北", "free-key");

    expect(performance.now() - started).toBeGreaterThanOrEqual(100);
  });

  test("不存在的路徑回 404", async () => {
    const response = await get(start(), "/nothing-here", "free-key");

    expect(response.status).toBe(404);
  });
});
