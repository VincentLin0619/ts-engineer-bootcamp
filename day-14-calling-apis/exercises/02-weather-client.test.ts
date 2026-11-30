import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";
import { startWeatherApi } from "../examples/weather-api/server.ts";

const { ApiError, getWeather, parseWeather } = await loadExercise<
  typeof import("./02-weather-client.ts")
>(import.meta.dir, "02-weather-client");

const KEYS = { "free-key": "free" } as const;

let server: Bun.Server<undefined>;

beforeEach(() => {
  server = startWeatherApi({ port: 0, keys: KEYS });
});

afterEach(async () => {
  await server.stop(true);
});

describe("練習 02：parseWeather 檢查回應", () => {
  test("合格的回應原樣回傳", () => {
    expect(
      parseWeather({ city: "台北", temperatureC: 26, condition: "多雲" }),
    ).toEqual({ city: "台北", temperatureC: 26, condition: "多雲" });
  });

  test("形狀不對時丟出錯誤", () => {
    const message = "回應格式不正確";
    expect(() => parseWeather(null)).toThrow(message);
    expect(() => parseWeather("台北 26 度")).toThrow(message);
    expect(() => parseWeather({ temperatureC: 26, condition: "晴" })).toThrow(
      message,
    );
    expect(() =>
      parseWeather({ city: "台北", temperatureC: "26", condition: "晴" }),
    ).toThrow(message);
    expect(() =>
      parseWeather({ city: "台北", temperatureC: 26, condition: "下雪" }),
    ).toThrow(message);
  });
});

describe("練習 02：getWeather 呼叫 API", () => {
  test("成功時回傳天氣", async () => {
    expect(await getWeather(server.url, "free-key", "高雄")).toEqual({
      city: "高雄",
      temperatureC: 31,
      condition: "晴",
    });
  });

  test("key 不正確時丟出 ApiError，帶著 401 與 server 的訊息", async () => {
    const error = await getWeather(server.url, "wrong", "高雄").catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 401, message: "API key 不正確" });
  });

  test("找不到城市時丟出 ApiError，帶著 404", async () => {
    const error = await getWeather(server.url, "free-key", "火星").catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: "找不到城市：火星" });
  });

  test("server 太慢時，超過 timeoutMs 就放棄", async () => {
    const slow = startWeatherApi({ port: 0, keys: KEYS, delayMs: 500 });
    try {
      const error = await getWeather(slow.url, "free-key", "高雄", 50).catch(
        (caught: unknown) => caught,
      );
      expect(error).toMatchObject({ name: "TimeoutError" });
    } finally {
      await slow.stop(true);
    }
  });

  test("連不上 server 時，錯誤照樣往外丟", async () => {
    const closed = startWeatherApi({ port: 0, keys: KEYS });
    const url = closed.url;
    await closed.stop(true);

    // Bun reports "nobody answered" as a TypeError.
    await expect(getWeather(url, "free-key", "高雄")).rejects.toBeInstanceOf(
      TypeError,
    );
  });

  test("錯誤的 body 不是 JSON 時，照樣丟出 ApiError", async () => {
    // Some servers answer errors with plain text, like Day 15's safety net.
    const plain = Bun.serve({
      port: 0,
      fetch: () => new Response("伺服器發生錯誤", { status: 500 }),
    });
    try {
      const error = await getWeather(plain.url, "free-key", "高雄").catch(
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 500, message: "未知的錯誤" });
    } finally {
      await plain.stop(true);
    }
  });
});
