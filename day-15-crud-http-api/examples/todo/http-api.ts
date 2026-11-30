// The HTTP layer of the Todo app (Day 15).
//
// This file only translates:
//   request  -> a TodoService call
//   result   -> a JSON response with the right status code
// It holds no business rules. Those stay in Todo and TodoService.
//
// Day 15 handles the requests that succeed. Any error, even one caused by
// the client, still ends up as a 500 from the safety net at the bottom.
// Day 16 turns client mistakes into 400 and 404.
import { ValidationError } from "./errors.ts";
import type { Priority } from "./todo.ts";
import { isPriority } from "./todo.ts";
import type { TodoFilter, TodoService } from "./todo-service.ts";

// What POST /todos accepts.
export type NewTodoBody = { title: string; priority?: Priority };

// What PATCH /todos/:id accepts.
export type TodoChangesBody = { title?: string; done?: boolean };

// Reads the request body as JSON. The result is `unknown`, because a client
// can send anything. Text that is not JSON makes request.json() throw.
async function readJsonBody(request: Request): Promise<unknown> {
  const body: unknown = await request.json();
  return body;
}

// Checks the body of POST /todos, one question at a time.
export function parseNewTodoBody(body: unknown): NewTodoBody {
  // 1. Is it an object at all?
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("request body 必須是 JSON 物件");
  }
  // 2. Does it have a title, and is the title text?
  if (!("title" in body) || typeof body.title !== "string") {
    throw new ValidationError("title 必須是文字");
  }
  // 3. priority is optional, but when present it must be a Priority.
  const priority = "priority" in body ? body.priority : undefined;
  if (priority !== undefined && !isPriority(priority)) {
    throw new ValidationError("priority 必須是 low、medium 或 high");
  }
  return { title: body.title, priority };
}

// Checks the body of PATCH /todos/:id.
export function parseTodoChangesBody(body: unknown): TodoChangesBody {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("request body 必須是 JSON 物件");
  }
  const title = "title" in body ? body.title : undefined;
  const done = "done" in body ? body.done : undefined;
  if (title === undefined && done === undefined) {
    throw new ValidationError("至少要提供 title 或 done 其中一個");
  }
  if (title !== undefined && typeof title !== "string") {
    throw new ValidationError("title 必須是文字");
  }
  if (done !== undefined && typeof done !== "boolean") {
    throw new ValidationError("done 必須是 true 或 false");
  }
  return { title, done };
}

// Turns the ":id" part of the path into a number. It arrives as text.
export function parseId(text: string): number {
  const id = Number(text);
  if (!Number.isInteger(id) || id < 1) {
    throw new ValidationError("id 必須是正整數");
  }
  return id;
}

// Turns the "?filter=..." part of the URL into a TodoFilter.
// `null` means the client did not send a filter at all.
export function parseFilter(text: string | null): TodoFilter {
  if (text === null) {
    return "all";
  }
  if (text === "all" || text === "open" || text === "done") {
    return text;
  }
  throw new ValidationError("filter 必須是 all、open 或 done");
}

// Starts the HTTP server. Pass port 0 to let the system pick a free port.
export function startTodoApi(
  service: TodoService,
  port: number,
): Bun.Server<undefined> {
  return Bun.serve({
    port,
    // The method names (GET, POST...) are fixed by HTTP, so the naming rule
    // is switched off for the routes, and only for the routes.
    // biome-ignore-start lint/style/useNamingConvention: HTTP methods are upper case
    routes: {
      "/todos": {
        // C: create one todo
        POST: async (request) => {
          const input = parseNewTodoBody(await readJsonBody(request));
          const todo = await service.add(input.title, input.priority);
          return Response.json(todo.toData(), { status: 201 });
        },
        // R: read many todos
        GET: async (request) => {
          const url = new URL(request.url);
          const filter = parseFilter(url.searchParams.get("filter"));
          const todos = await service.list(filter);
          return Response.json(todos.map((todo) => todo.toData()));
        },
      },
      "/todos/:id": {
        // R: read one todo
        GET: async (request) => {
          const todo = await service.get(parseId(request.params.id));
          return Response.json(todo.toData());
        },
        // U: change the title, the done flag, or both
        PATCH: async (request) => {
          const id = parseId(request.params.id);
          const changes = parseTodoChangesBody(await readJsonBody(request));
          let todo = await service.get(id);
          if (changes.title !== undefined) {
            todo = await service.rename(id, changes.title);
          }
          if (changes.done === true) {
            todo = await service.complete(id);
          }
          if (changes.done === false) {
            todo = await service.reopen(id);
          }
          return Response.json(todo.toData());
        },
        // D: delete one todo
        DELETE: async (request) => {
          await service.remove(parseId(request.params.id));
          return new Response(null, { status: 204 });
        },
      },
    },
    // biome-ignore-end lint/style/useNamingConvention: HTTP methods are upper case
    // The safety net: runs when a route handler throws. Without it Bun treats
    // the error as uncaught. The real reason is logged here on the server;
    // the client only learns that something went wrong.
    error(error) {
      console.error(`[500] ${error.message}`);
      return new Response("伺服器發生錯誤", { status: 500 });
    },
  });
}
