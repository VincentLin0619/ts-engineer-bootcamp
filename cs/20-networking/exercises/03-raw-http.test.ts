import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { buildResponse, parseRequest } = await loadExercise<
  typeof import("./03-raw-http.ts")
>(import.meta.dir, "03-raw-http");

describe("練習 03：HTTP 就是一段文字", () => {
  test("parseRequest 拆出方法、路徑、標頭與空的 body", () => {
    const request = parseRequest(
      "GET /todos HTTP/1.1\r\nHost: localhost:3000\r\nAccept: */*\r\n\r\n",
    );
    expect(request.method).toBe("GET");
    expect(request.path).toBe("/todos");
    expect(request.body).toBe("");
    expect(request.headers).toBeInstanceOf(Map);
    expect(request.headers.size).toBe(2);
    expect(request.headers.get("host")).toBe("localhost:3000");
    expect(request.headers.get("accept")).toBe("*/*");
  });

  test("parseRequest 標頭名稱轉小寫，值去掉前後空白，只在第一個冒號切開", () => {
    const request = parseRequest(
      "POST /todos HTTP/1.1\r\nContent-Type:   application/json  \r\nX-Note: a:b:c\r\n\r\n{}",
    );
    expect(request.headers.get("content-type")).toBe("application/json");
    expect(request.headers.get("x-note")).toBe("a:b:c");
    expect(request.headers.has("Content-Type")).toBe(false);
  });

  test("parseRequest 空行後面全部都是 body，body 裡可以有 \\r\\n", () => {
    const json = parseRequest(
      'POST /todos HTTP/1.1\r\nContent-Length: 21\r\n\r\n{"title":"買牛奶"}',
    );
    expect(json.method).toBe("POST");
    expect(json.body).toBe('{"title":"買牛奶"}');
    const twoLines = parseRequest(
      "POST /notes HTTP/1.1\r\n\r\n第一行\r\n第二行",
    );
    expect(twoLines.body).toBe("第一行\r\n第二行");
    expect(twoLines.headers.size).toBe(0);
  });

  test("parseRequest 沒有標頭結束的空行時丟出錯誤", () => {
    // A valid request first, so this test fails until the function works.
    expect(parseRequest("GET / HTTP/1.1\r\n\r\n").path).toBe("/");
    expect(() => parseRequest("GET / HTTP/1.1\r\nHost: a.example")).toThrow(
      "找不到標頭結束的空行",
    );
    expect(() => parseRequest("GET / HTTP/1.1\n\n")).toThrow(
      "找不到標頭結束的空行",
    );
  });

  test("parseRequest 的 request 行不是剛好三段時丟出錯誤", () => {
    // A valid request first, so this test fails until the function works.
    expect(parseRequest("DELETE /todos/2 HTTP/1.1\r\n\r\n").method).toBe(
      "DELETE",
    );
    expect(() => parseRequest("GET /todos\r\n\r\n")).toThrow(
      "不是合法的 request 行",
    );
    expect(() => parseRequest("GET /my todos HTTP/1.1\r\n\r\n")).toThrow(
      "不是合法的 request 行",
    );
  });

  test("parseRequest 標頭沒有冒號時丟出錯誤，寫出那一行", () => {
    // A valid request first, so this test fails until the function works.
    expect(parseRequest("GET / HTTP/1.1\r\nA: 1\r\n\r\n").headers.size).toBe(1);
    expect(() =>
      parseRequest("GET / HTTP/1.1\r\nHost localhost\r\n\r\n"),
    ).toThrow("不是合法的標頭：Host localhost");
  });

  test("buildResponse 照格式寫出整段回應", () => {
    expect(buildResponse(200, "OK", "Hello")).toBe(
      "HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: 5\r\n\r\nHello",
    );
    expect(buildResponse(204, "No Content", "")).toBe(
      "HTTP/1.1 204 No Content\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: 0\r\n\r\n",
    );
  });

  test("buildResponse 的 Content-Length 算的是 UTF-8 位元組，不是字數", () => {
    expect(buildResponse(200, "OK", "你好")).toBe(
      "HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: 6\r\n\r\n你好",
    );
    expect(buildResponse(404, "Not Found", "找不到這一筆")).toContain(
      "\r\nContent-Length: 18\r\n",
    );
  });

  test("用 parseRequest 讀 buildResponse 的標頭寫法也行得通", () => {
    // The header lines of a response follow the same "Name: value" rule.
    const response = buildResponse(201, "Created", "HTTP 就是一段文字");
    const asRequest = parseRequest(
      response.replace("HTTP/1.1 201 Created", "POST /echo HTTP/1.1"),
    );
    expect(asRequest.headers.get("content-length")).toBe("23");
    expect(asRequest.body).toBe("HTTP 就是一段文字");
  });
});
