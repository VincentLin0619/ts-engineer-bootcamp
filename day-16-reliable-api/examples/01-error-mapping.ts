// Run from the project root:
//   bun run day-16-reliable-api/examples/01-error-mapping.ts
//
// Sends the wrong requests from Day 15's 04-todo-api-demo.ts, plus a few
// more. Yesterday every one of them got 500. Today toErrorResponse sorts
// them out.
import { startTodoApi } from "./todo/http-api.ts";
import { InMemoryTodoRepository } from "./todo/in-memory-todo-repository.ts";
import { TodoService } from "./todo/todo-service.ts";

// Wiring: storage -> service -> HTTP layer.
const service = new TodoService(new InMemoryTodoRepository());
const server = startTodoApi(service, 0);

// Sends one request and prints the request line, the status and the body.
async function show(
  method: string,
  path: string,
  body?: string,
): Promise<void> {
  const response = await fetch(new URL(path, server.url), {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body,
  });
  console.log(`${method} ${path}${body === undefined ? "" : ` ${body}`}`);
  console.log(`  -> ${response.status} ${await response.text()}`);
}

// One todo to work with.
await show("POST", "/todos", '{"title":"買牛奶"}');

console.log("=== 400：client 送的資料不合規則 ===");
await show("POST", "/todos", '{"title":"   "}');
await show("POST", "/todos", '{"name":"買牛奶"}');
await show("POST", "/todos", '{"title":"買牛奶"}');
await show("POST", "/todos", "{ title: 買牛奶");
await show("PATCH", "/todos/1", '{"done":"yes"}');
await show("GET", "/todos/abc");

console.log("=== 404：要找的東西不存在 ===");
await show("GET", "/todos/99");
await show("DELETE", "/todos/99");
await show("GET", "/nothing-here");

await server.stop();
