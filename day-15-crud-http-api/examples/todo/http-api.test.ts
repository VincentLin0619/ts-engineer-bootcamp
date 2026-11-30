// Run from the project root:
//   bun test day-15-crud-http-api/examples/todo
//
// These tests talk to a real server over HTTP, the same way curl does.
// Day 15 only checks requests that should succeed. Every failing request
// still gets 500 today; Day 16 turns them into 400 and 404.
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { startTodoApi } from "./http-api.ts";
import { InMemoryTodoRepository } from "./in-memory-todo-repository.ts";
import { TodoService } from "./todo-service.ts";

let server: Bun.Server<undefined>;

// Before every test: a fresh server with empty in-memory storage.
// Port 0 means "pick any free port", so tests never fight over a port.
beforeEach(() => {
  const service = new TodoService(new InMemoryTodoRepository());
  server = startTodoApi(service, 0);
});

// After every test: stop the server so nothing keeps running.
afterEach(async () => {
  await server.stop(true);
});

// Builds a full URL such as http://localhost:51234/todos/1.
function urlOf(path: string): URL {
  return new URL(path, server.url);
}

// Sends a request with a JSON body.
function sendJson(
  method: string,
  path: string,
  body: unknown,
): Promise<Response> {
  return fetch(urlOf(path), {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /todos（C）", () => {
  test("新增成功回 201 與新的待辦事項", async () => {
    const response = await sendJson("POST", "/todos", { title: "買牛奶" });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      id: 1,
      title: "買牛奶",
      done: false,
      priority: "medium",
    });
  });

  test("可以指定 priority", async () => {
    const response = await sendJson("POST", "/todos", {
      title: "繳電費",
      priority: "high",
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ priority: "high" });
  });
});

describe("GET /todos（R）", () => {
  test("沒有資料時回 200 與空陣列", async () => {
    const response = await fetch(urlOf("/todos"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  test("用 filter 篩選", async () => {
    await sendJson("POST", "/todos", { title: "買牛奶" });
    await sendJson("POST", "/todos", { title: "寫作業" });
    await sendJson("PATCH", "/todos/1", { done: true });

    const open = await fetch(urlOf("/todos?filter=open"));
    const done = await fetch(urlOf("/todos?filter=done"));
    const all = await fetch(urlOf("/todos?filter=all"));

    expect(await open.json()).toMatchObject([{ id: 2, title: "寫作業" }]);
    expect(await done.json()).toMatchObject([{ id: 1, title: "買牛奶" }]);
    expect(await all.json()).toHaveLength(2);
  });
});

describe("GET /todos/:id（R）", () => {
  test("回 200 與那一筆待辦事項", async () => {
    await sendJson("POST", "/todos", { title: "買牛奶" });

    const response = await fetch(urlOf("/todos/1"));

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: 1, title: "買牛奶" });
  });
});

describe("PATCH /todos/:id（U）", () => {
  test("改標題", async () => {
    await sendJson("POST", "/todos", { title: "買牛奶" });

    const response = await sendJson("PATCH", "/todos/1", { title: "買豆漿" });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: 1, title: "買豆漿" });
  });

  test("標記完成，再改回未完成", async () => {
    await sendJson("POST", "/todos", { title: "買牛奶" });

    const completed = await sendJson("PATCH", "/todos/1", { done: true });
    expect(await completed.json()).toMatchObject({ done: true });

    const reopened = await sendJson("PATCH", "/todos/1", { done: false });
    expect(await reopened.json()).toMatchObject({ done: false });
  });

  test("修改的結果有存起來", async () => {
    await sendJson("POST", "/todos", { title: "買牛奶" });
    await sendJson("PATCH", "/todos/1", { title: "買豆漿", done: true });

    const response = await fetch(urlOf("/todos/1"));

    expect(await response.json()).toEqual({
      id: 1,
      title: "買豆漿",
      done: true,
      priority: "medium",
    });
  });
});

describe("DELETE /todos/:id（D）", () => {
  test("刪除成功回 204，而且沒有 body", async () => {
    await sendJson("POST", "/todos", { title: "買牛奶" });

    const response = await fetch(urlOf("/todos/1"), { method: "DELETE" });

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
  });
});

describe("錯誤的 request：今天一律是 500，Day 16 修正", () => {
  // Each request below is the client's mistake, so it should not be a 500.
  // Today the server has only a safety net that turns every error into 500.
  test("標題空白", async () => {
    const response = await sendJson("POST", "/todos", { title: "   " });

    expect(response.status).toBe(500);
    expect(await response.text()).toBe("伺服器發生錯誤");
  });

  test("body 不是合法的 JSON", async () => {
    const response = await fetch(urlOf("/todos"), {
      method: "POST",
      body: "{ title: 買牛奶",
    });

    expect(response.status).toBe(500);
  });

  test("id 不是數字", async () => {
    const response = await fetch(urlOf("/todos/abc"));

    expect(response.status).toBe(500);
  });

  test("id 不存在", async () => {
    const response = await fetch(urlOf("/todos/99"));

    expect(response.status).toBe(500);
  });
});

describe("其他情況", () => {
  test("不存在的路徑回 404", async () => {
    const response = await fetch(urlOf("/nothing-here"));

    expect(response.status).toBe(404);
  });

  test("回應的 Content-Type 是 JSON", async () => {
    const response = await fetch(urlOf("/todos"));

    expect(response.headers.get("Content-Type")).toContain("application/json");
  });
});
