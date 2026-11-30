import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const { authHeaders, readApiKey, weatherUrl } = await loadExercise<
  typeof import("./01-build-url.ts")
>(import.meta.dir, "01-build-url");

const BASE = new URL("http://localhost:4000");

// Environment variable names are upper case, so they are written as
// computed keys: { [KEY_NAME]: "..." }.
const KEY_NAME = "WEATHER_API_KEY";
const OTHER_NAME = "OTHER_KEY";

describe("練習 01：組出網址、標頭，讀出 API key", () => {
  test("weatherUrl 組出 /weather 與 city 參數", () => {
    const url = weatherUrl(BASE, "Tokyo");

    expect(url.pathname).toBe("/weather");
    expect(url.searchParams.get("city")).toBe("Tokyo");
    expect(url.origin).toBe("http://localhost:4000");
  });

  test("weatherUrl 會幫中文與空格編碼，讀回來是原字", () => {
    const taipei = weatherUrl(BASE, "台北");
    const newYork = weatherUrl(BASE, "New York");

    expect(taipei.searchParams.get("city")).toBe("台北");
    expect(newYork.searchParams.get("city")).toBe("New York");
    // On the wire the text is encoded, so no raw space or Chinese is sent.
    expect(newYork.href).not.toContain(" ");
    expect(taipei.href).not.toContain("台北");
  });

  test("weatherUrl 不會被城市名稱裡的 & 或 = 弄亂", () => {
    const url = weatherUrl(BASE, "A&B=C");

    expect(url.searchParams.get("city")).toBe("A&B=C");
    expect([...url.searchParams.keys()]).toEqual(["city"]);
  });

  test("authHeaders 把 key 放進 Authorization 標頭", () => {
    const headers = authHeaders("abc123");

    expect(headers.get("Authorization")).toBe("Bearer abc123");
  });

  test("readApiKey 從環境變數讀出 key", () => {
    expect(readApiKey({ [KEY_NAME]: "abc123" })).toBe("abc123");
  });

  test("readApiKey 找不到或是空字串時丟出錯誤", () => {
    const message = "找不到 WEATHER_API_KEY，請在專案根目錄的 .env 設定";
    expect(() => readApiKey({})).toThrow(message);
    expect(() => readApiKey({ [KEY_NAME]: "" })).toThrow(message);
    expect(() => readApiKey({ [OTHER_NAME]: "abc" })).toThrow(message);
  });
});
