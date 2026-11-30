// Run from the project root:
//   bun run day-13-what-is-an-api/examples/01-apis-you-know.ts
//
// Four APIs, one idea: you only need to know what to give and what you get
// back. How the other side does its work stays hidden.
import { Database } from "bun:sqlite";
import { join } from "node:path";
import { InMemoryTodoRepository } from "./todo/in-memory-todo-repository.ts";
import { SqliteTodoRepository } from "./todo/sqlite-todo-repository.ts";
import { Todo } from "./todo/todo.ts";
import type { TodoRepository } from "./todo/todo-repository.ts";

// 1. A class (Day 08). Its public methods are its API. The `#` fields
//    inside are hidden, so the class can change them without telling you.
console.log("=== 1. 類別的公開方法 ===");
const todo = new Todo(1, "買牛奶");
todo.complete();
console.log(todo.toData());

// 2. An interface (Day 09). The caller only knows TodoRepository. Two very
//    different implementations answer the same calls the same way.
console.log("=== 2. 介面：同一個約定，兩種實作 ===");
async function addAndCount(repository: TodoRepository): Promise<number> {
  await repository.create({ title: "繳電費", priority: "high" });
  const todos = await repository.findAll();
  return todos.length;
}
const inMemory = new InMemoryTodoRepository();
const sqlite = new SqliteTodoRepository(new Database(":memory:"));
console.log("記憶體版：", await addAndCount(inMemory), "筆");
console.log("SQLite 版：", await addAndCount(sqlite), "筆");

// 3. A built-in API of Bun (Day 11). You call Bun.file().text(); how Bun
//    talks to the operating system is not your business.
console.log("=== 3. Bun 內建的 API ===");
const readme = await Bun.file(join(import.meta.dir, "..", "README.md")).text();
console.log("README 的第一行：", readme.split("\n")[0]);

// 4. A Web API. The same idea, but the call travels over the network as
//    an HTTP request. Here both sides run in this one program.
console.log("=== 4. Web API：隔著網路的約定 ===");
const server = Bun.serve({
  port: 0,
  routes: {
    "/hello": () => Response.json({ message: "你好，我是 server" }),
  },
});
const response = await fetch(new URL("/hello", server.url));
console.log("狀態碼：", response.status);
console.log("body：", await response.json());
await server.stop();
