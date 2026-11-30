// Exercise 02: write checks that catch a broken API.
//
// Each function sends one request to the notes API at `baseUrl`, then uses
// `expect` to check the answer. When the answer is right, the function
// simply finishes. When it is wrong, `expect` throws and the check fails.
//
// The tests run every check twice:
//   - against the finished API in examples/notes-api.ts: it must pass
//   - against a server with one deliberate bug: it must fail
// A check that passes for both servers does not check anything.
//
// The API (see examples/notes-api.ts):
//   POST /notes { "text": string } -> 201 { "id": number, "text": string }
//   GET /notes/:id with no such note -> 404 { "error": string }
//   POST /notes with a wrong body    -> 400 { "error": string }
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-16
import { expect } from "bun:test";

// POST /notes with the body { "text": "記得帶傘" }.
// Check: the status is 201, and the body has "text": "記得帶傘" and a
// number "id". Hint: expect(body).toEqual({ id: expect.any(Number), text: "記得帶傘" })
export async function checkCreateReturns201(baseUrl: URL): Promise<void> {
  // TODO: send the request with fetch, then expect(...) the answer
  throw new Error("TODO：尚未完成 checkCreateReturns201");
}

// GET /notes/999, a note that does not exist.
// Check: the status is 404, and the body is { "error": <any string> }.
// Hint: expect.any(String) matches any string.
export async function checkMissingNoteIs404(baseUrl: URL): Promise<void> {
  // TODO: send the request with fetch, then expect(...) the answer
  throw new Error("TODO：尚未完成 checkMissingNoteIs404");
}

// POST /notes with the body { "text": 42 }: text must be a string.
// Check: the status is 400, and the body is { "error": <any string> }.
export async function checkBadBodyIs400(baseUrl: URL): Promise<void> {
  // TODO: send the request with fetch, then expect(...) the answer
  throw new Error("TODO：尚未完成 checkBadBodyIs400");
}
