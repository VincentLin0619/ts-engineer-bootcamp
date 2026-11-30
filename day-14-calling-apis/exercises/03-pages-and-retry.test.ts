import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";
import { startWeatherApi } from "../examples/weather-api/server.ts";

const { ApiError, listAllCities, withRetry } = await loadExercise<
  typeof import("./03-pages-and-retry.ts")
>(import.meta.dir, "03-pages-and-retry");

let server: Bun.Server<undefined>;

beforeEach(() => {
  server = startWeatherApi({ port: 0, keys: { "free-key": "free" } });
});

afterEach(async () => {
  await server.stop(true);
});

describe("練習 03（加練）：分頁與重試", () => {
  test("listAllCities 一頁一頁讀到最後", async () => {
    expect(await listAllCities(server.url, "free-key")).toEqual([
      "台北",
      "台中",
      "台南",
      "高雄",
      "花蓮",
      "New York",
      "Tokyo",
    ]);
  });

  test("listAllCities 遇到錯誤時丟出 ApiError", async () => {
    await expect(listAllCities(server.url, "wrong")).rejects.toBeInstanceOf(
      ApiError,
    );
  });

  test("withRetry 遇到 503 會重試，成功就停", async () => {
    let calls = 0;
    const result = await withRetry(async () => {
      calls += 1;
      if (calls < 3) {
        throw new ApiError(503, "暫時無法服務");
      }
      return "成功";
    }, 3);

    expect(result).toBe("成功");
    expect(calls).toBe(3);
  });

  test("withRetry 遇到 429 也會重試", async () => {
    let calls = 0;
    const result = await withRetry(async () => {
      calls += 1;
      if (calls === 1) {
        throw new ApiError(429, "太多 request");
      }
      return calls;
    }, 2);

    expect(result).toBe(2);
  });

  test("withRetry 次數用完就丟出最後一個錯誤", async () => {
    let calls = 0;
    const task = async (): Promise<string> => {
      calls += 1;
      throw new ApiError(500, `第 ${calls} 次失敗`);
    };

    await expect(withRetry(task, 3)).rejects.toThrow("第 3 次失敗");
    expect(calls).toBe(3);
  });

  test("withRetry 遇到 404 這類 client 的錯，不重試", async () => {
    let calls = 0;
    const task = async (): Promise<string> => {
      calls += 1;
      throw new ApiError(404, "找不到");
    };

    await expect(withRetry(task, 3)).rejects.toThrow("找不到");
    expect(calls).toBe(1);
  });

  test("withRetry 遇到不是 ApiError 的錯誤，不重試", async () => {
    let calls = 0;
    const task = async (): Promise<string> => {
      calls += 1;
      throw new Error("程式寫錯了");
    };

    await expect(withRetry(task, 3)).rejects.toThrow("程式寫錯了");
    expect(calls).toBe(1);
  });
});
