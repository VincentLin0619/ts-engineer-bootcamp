// Exercise 02: build a small HTTP API with Bun.serve and its `routes`.
//
// The API manages notes that are kept in an array in memory.
//
// | Method and path     | Success | What it does                              |
// | ------------------- | ------- | ----------------------------------------- |
// | POST /notes         | 201     | body { "text": string }, replies the note |
// | GET /notes          | 200     | replies every note as an array            |
// | GET /notes/:id      | 200     | replies one note                          |
// | DELETE /notes/:id   | 204     | removes one note, replies no body         |
//
// Today only requests that succeed are tested. When the body or the id is
// wrong, just throw an Error. Add the same safety net as
// examples/todo/http-api.ts (the `error` option that replies 500), so a
// thrown error does not crash the server. Day 16 turns those into 400/404.
//
// The first note gets id 1, the next one id 2, and so on.
//
// Example:
//   POST /notes  { "text": "記得帶傘" }  -> 201 { "id": 1, "text": "記得帶傘" }
//   GET /notes/1                         -> 200 { "id": 1, "text": "記得帶傘" }
//
// Biome wants camelCase property names, but HTTP methods are upper case.
// Wrap your `routes` in these two comments to allow them:
//
//   // biome-ignore-start lint/style/useNamingConvention: HTTP methods are upper case
//   routes: { ... },
//   // biome-ignore-end lint/style/useNamingConvention: HTTP methods are upper case
//
// Run the tests with: bun test day-15

export type Note = { id: number; text: string };

// Starts the server on the given port and returns it.
// The tests pass port 0 and stop the server when they are done.
export function startNotesApi(port: number): Bun.Server<undefined> {
  // The data lives here, so every call to startNotesApi starts empty.
  let notes: Note[] = [];
  let nextId = 1;

  // TODO: return Bun.serve({ port, routes: { ... }, error() { ... } })
  throw new Error("TODO：尚未完成 startNotesApi");
}
