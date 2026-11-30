import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const { crudLetterOf, restEndpoint, statusGroupOf, whoShouldFix } =
  await loadExercise<typeof import("./02-http-vocabulary.ts")>(
    import.meta.dir,
    "02-http-vocabulary",
  );

describe("練習 02：HTTP 與 REST 的詞彙", () => {
  test("crudLetterOf 把 HTTP 方法對應到 CRUD", () => {
    expect(crudLetterOf("POST")).toBe("C");
    expect(crudLetterOf("GET")).toBe("R");
    expect(crudLetterOf("PATCH")).toBe("U");
    expect(crudLetterOf("DELETE")).toBe("D");
    expect(crudLetterOf("HELLO")).toBeUndefined();
  });

  test("statusGroupOf 分辨成功、client 的錯、server 的錯", () => {
    expect(statusGroupOf(200)).toBe("success");
    expect(statusGroupOf(201)).toBe("success");
    expect(statusGroupOf(204)).toBe("success");
    expect(statusGroupOf(400)).toBe("client-error");
    expect(statusGroupOf(404)).toBe("client-error");
    expect(statusGroupOf(500)).toBe("server-error");
    expect(statusGroupOf(302)).toBeUndefined();
  });

  test("whoShouldFix：4xx 由 client 修正", () => {
    expect(whoShouldFix(400)).toBe("client");
    expect(whoShouldFix(401)).toBe("client");
    expect(whoShouldFix(403)).toBe("client");
    expect(whoShouldFix(404)).toBe("client");
    expect(whoShouldFix(429)).toBe("client");
  });

  test("whoShouldFix：5xx 由 server 修正，成功不需要修正", () => {
    expect(whoShouldFix(500)).toBe("server");
    expect(whoShouldFix(503)).toBe("server");
    expect(whoShouldFix(200)).toBeUndefined();
    expect(whoShouldFix(204)).toBeUndefined();
  });

  test("restEndpoint 組出 REST 風格的端點", () => {
    expect(restEndpoint("C", "notes")).toBe("POST /notes");
    expect(restEndpoint("R", "notes")).toBe("GET /notes");
    expect(restEndpoint("R", "notes", 7)).toBe("GET /notes/7");
    expect(restEndpoint("U", "notes", 7)).toBe("PATCH /notes/7");
    expect(restEndpoint("D", "notes", 7)).toBe("DELETE /notes/7");
  });

  test("restEndpoint 的網址裡沒有動詞", () => {
    expect(restEndpoint("C", "books")).toBe("POST /books");
    expect(restEndpoint("D", "books", 1)).toBe("DELETE /books/1");
  });
});
