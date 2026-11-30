import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const {
  InvalidBodyError,
  NoteNotFoundError,
  readJson,
  statusCodeOf,
  toErrorResponse,
} = await loadExercise<typeof import("./01-error-mapping.ts")>(
  import.meta.dir,
  "01-error-mapping",
);

function jsonRequest(body: string): Request {
  return new Request("http://localhost/notes", { method: "POST", body });
}

describe("練習 01：把錯誤對應到狀態碼", () => {
  test("statusCodeOf：client 的錯是 4xx", () => {
    expect(statusCodeOf(new InvalidBodyError("text 必須是文字"))).toBe(400);
    expect(statusCodeOf(new NoteNotFoundError(7))).toBe(404);
  });

  test("statusCodeOf：沒預料到的錯誤是 500", () => {
    expect(statusCodeOf(new Error("資料庫壞了"))).toBe(500);
    expect(statusCodeOf("不是 Error 物件")).toBe(500);
  });

  test("toErrorResponse：400 與錯誤訊息", async () => {
    const response = toErrorResponse(new InvalidBodyError("text 必須是文字"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "text 必須是文字" });
  });

  test("toErrorResponse：404 與錯誤訊息", async () => {
    const response = toErrorResponse(new NoteNotFoundError(7));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "找不到 id 為 7 的筆記" });
  });

  test("toErrorResponse：500 不洩漏原本的訊息", async () => {
    const response = toErrorResponse(new Error("資料庫密碼是 1234"));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "伺服器發生未預期的錯誤",
    });
  });

  test("readJson：合法的 JSON 回傳解析後的值", async () => {
    expect(await readJson(jsonRequest('{ "text": "記得帶傘" }'))).toEqual({
      text: "記得帶傘",
    });
    expect(await readJson(jsonRequest("42"))).toBe(42);
  });

  test("readJson：不合法的 JSON 丟出 InvalidBodyError", async () => {
    await expect(readJson(jsonRequest("{ text: 記得帶傘"))).rejects.toThrow(
      InvalidBodyError,
    );
    await expect(readJson(jsonRequest(""))).rejects.toThrow(
      "body 必須是合法的 JSON",
    );
  });
});
