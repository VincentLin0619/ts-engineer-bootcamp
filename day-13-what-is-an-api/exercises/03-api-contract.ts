// Exercise 03 (optional): write down the contract of a REST API.
//
// Before writing a server, agree on its contract: which endpoints exist and
// which status code each one answers with on success. This is the same
// table as the Todo API's, for any resource name.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-13

export type Endpoint = { method: string; path: string; status: number };

// Return the five endpoints for a resource, in this order:
//   C  POST   /<resource>      201
//   R  GET    /<resource>      200
//   R  GET    /<resource>/:id  200
//   U  PATCH  /<resource>/:id  200
//   D  DELETE /<resource>/:id  204
// contractFor("notes")[0] -> { method: "POST", path: "/notes", status: 201 }
export function contractFor(resource: string): Endpoint[] {
  // TODO: return the five endpoints
  throw new Error("TODO：尚未完成 contractFor");
}

// Turn each endpoint into one line: "<method> <path> → <status>".
// formatContract([{ method: "POST", path: "/notes", status: 201 }])
//   -> ["POST /notes → 201"]
export function formatContract(endpoints: readonly Endpoint[]): string[] {
  // TODO: use map
  throw new Error("TODO：尚未完成 formatContract");
}
