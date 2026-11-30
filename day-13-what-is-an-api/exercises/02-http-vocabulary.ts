// Exercise 02: the words of HTTP and REST.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-13

export type CrudLetter = "C" | "R" | "U" | "D";

// Map an HTTP method to the CRUD letter it stands for in a REST API.
// Any other text has no letter.
// crudLetterOf("POST")   -> "C"
// crudLetterOf("GET")    -> "R"
// crudLetterOf("PATCH")  -> "U"
// crudLetterOf("DELETE") -> "D"
// crudLetterOf("HELLO")  -> undefined
export function crudLetterOf(method: string): CrudLetter | undefined {
  // TODO: return the letter for the method
  throw new Error("TODO：尚未完成 crudLetterOf");
}

export type StatusGroup = "success" | "client-error" | "server-error";

// Tell which group a status code belongs to.
// 200-299 -> "success", 400-499 -> "client-error", 500-599 -> "server-error".
// Any other number has no group.
// statusGroupOf(201) -> "success"
// statusGroupOf(404) -> "client-error"
// statusGroupOf(500) -> "server-error"
// statusGroupOf(302) -> undefined
export function statusGroupOf(status: number): StatusGroup | undefined {
  // TODO: return the group for the status code
  throw new Error("TODO：尚未完成 statusGroupOf");
}

// Who has to change something before the request can succeed?
// A client error (4xx) is fixed by the client: send different data, a
// valid key, wait for the rate limit, ...
// A server error (5xx) is fixed by whoever runs the server.
// A success needs no fix, so the answer is undefined.
// Hint: use statusGroupOf.
// whoShouldFix(401) -> "client"
// whoShouldFix(503) -> "server"
// whoShouldFix(200) -> undefined
export function whoShouldFix(status: number): "client" | "server" | undefined {
  // TODO: turn the group into "client", "server" or undefined
  throw new Error("TODO：尚未完成 whoShouldFix");
}

// Build a REST endpoint as "<METHOD> <path>". The path is the resource
// name, plus "/<id>" when an id is given. The method comes from the letter:
// C -> POST, R -> GET, U -> PATCH, D -> DELETE.
// restEndpoint("C", "notes")    -> "POST /notes"
// restEndpoint("R", "notes", 7) -> "GET /notes/7"
// restEndpoint("D", "notes", 7) -> "DELETE /notes/7"
export function restEndpoint(
  letter: CrudLetter,
  resource: string,
  id?: number,
): string {
  // TODO: pick the method, then build the path
  throw new Error("TODO：尚未完成 restEndpoint");
}
