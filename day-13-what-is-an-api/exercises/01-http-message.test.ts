import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const { headerValue, parseRequestLine, parseStatusLine } = await loadExercise<
  typeof import("./01-http-message.ts")
>(import.meta.dir, "01-http-message");

describe("練習 01：讀懂 HTTP 訊息", () => {
  test("parseRequestLine 拆出方法、路徑與 query string", () => {
    expect(parseRequestLine("GET /todos?filter=open HTTP/1.1")).toEqual({
      method: "GET",
      path: "/todos",
      query: "filter=open",
    });
    expect(parseRequestLine("POST /todos HTTP/1.1")).toEqual({
      method: "POST",
      path: "/todos",
      query: "",
    });
    expect(parseRequestLine("DELETE /todos/2 HTTP/1.1")).toEqual({
      method: "DELETE",
      path: "/todos/2",
      query: "",
    });
  });

  test("parseRequestLine 拒絕格式不對的那一行", () => {
    expect(() => parseRequestLine("GET /todos")).toThrow(
      "不是合法的 request 行",
    );
    expect(() => parseRequestLine("")).toThrow("不是合法的 request 行");
    expect(() => parseRequestLine("GET /todos HTTP/1.1 extra")).toThrow(
      "不是合法的 request 行",
    );
  });

  test("parseStatusLine 拆出狀態碼與說明", () => {
    expect(parseStatusLine("HTTP/1.1 201 Created")).toEqual({
      status: 201,
      reason: "Created",
    });
    expect(parseStatusLine("HTTP/1.1 404 Not Found")).toEqual({
      status: 404,
      reason: "Not Found",
    });
    expect(parseStatusLine("HTTP/1.1 500 Internal Server Error")).toEqual({
      status: 500,
      reason: "Internal Server Error",
    });
  });

  test("headerValue 找出標頭的值，名稱不分大小寫", () => {
    const lines = [
      "Content-Type: application/json",
      "Authorization:   Bearer abc123  ",
    ];
    expect(headerValue(lines, "Content-Type")).toBe("application/json");
    expect(headerValue(lines, "content-type")).toBe("application/json");
    expect(headerValue(lines, "AUTHORIZATION")).toBe("Bearer abc123");
  });

  test("headerValue 找不到時回傳 undefined", () => {
    expect(headerValue(["Content-Type: text/plain"], "Accept")).toBeUndefined();
    expect(headerValue([], "Accept")).toBeUndefined();
  });

  test("headerValue 只在第一個冒號切開", () => {
    expect(headerValue(["Host: localhost:3000"], "host")).toBe(
      "localhost:3000",
    );
  });
});
