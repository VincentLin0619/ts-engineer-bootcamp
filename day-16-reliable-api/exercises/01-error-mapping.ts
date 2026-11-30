// Exercise 01: turn errors into status codes, all in one place.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-16

// The two error classes below are finished. Do not change them.

// The request body breaks a rule.
export class InvalidBodyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBodyError";
  }
}

// The requested note does not exist.
export class NoteNotFoundError extends Error {
  constructor(id: number) {
    super(`找不到 id 為 ${id} 的筆記`);
    this.name = "NoteNotFoundError";
  }
}

// Decide which status code an error becomes.
// InvalidBodyError  -> 400
// NoteNotFoundError -> 404
// anything else     -> 500
// statusCodeOf(new NoteNotFoundError(7)) -> 404
export function statusCodeOf(error: unknown): number {
  // TODO: use instanceof to tell the errors apart
  throw new Error("TODO：尚未完成 statusCodeOf");
}

// Build the error response. The body is always { "error": string }.
//   400 and 404: the message of the error
//   500:         always "伺服器發生未預期的錯誤". The real message may
//                reveal how the server works inside, so it stays private.
// Use statusCodeOf to pick the status.
//
// toErrorResponse(new NoteNotFoundError(7))
//   -> status 404, body { "error": "找不到 id 為 7 的筆記" }
export function toErrorResponse(error: unknown): Response {
  // TODO: return Response.json({ error: ... }, { status: ... })
  throw new Error("TODO：尚未完成 toErrorResponse");
}

// Read the body of a request as JSON.
// When the body is not valid JSON, request.json() throws a SyntaxError.
// Catch it and throw new InvalidBodyError("body 必須是合法的 JSON") instead,
// so the client gets 400, not 500.
//
// readJson(a request whose body is '{ "text": "記得帶傘" }') -> { text: "記得帶傘" }
// readJson(a request whose body is '{ text: 記得帶傘')       -> throws InvalidBodyError
export async function readJson(request: Request): Promise<unknown> {
  // TODO: try request.json(), and turn a failure into InvalidBodyError
  throw new Error("TODO：尚未完成 readJson");
}
