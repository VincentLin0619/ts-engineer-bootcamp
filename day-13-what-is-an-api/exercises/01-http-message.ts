// Exercise 01: read the parts of an HTTP message.
//
// An HTTP message is plain text. The first line says what is going on,
// then come the headers, one per line. Each function below reads one part.
// No server is needed yet.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-13

export type RequestLine = { method: string; path: string; query: string };

// Split the first line of a request into its parts.
// The line has exactly three parts separated by single spaces:
//   <method> <target> <version>
// The target may contain "?". The text before "?" is the path, the text
// after it is the query string ("" when there is no "?").
// When the line does not have exactly three parts,
// throw new Error("不是合法的 request 行").
//
// parseRequestLine("GET /todos?filter=open HTTP/1.1")
//   -> { method: "GET", path: "/todos", query: "filter=open" }
// parseRequestLine("POST /todos HTTP/1.1")
//   -> { method: "POST", path: "/todos", query: "" }
// parseRequestLine("GET /todos") -> throws
export function parseRequestLine(line: string): RequestLine {
  // TODO: split the line with .split(" "), then split the target at "?"
  throw new Error("TODO：尚未完成 parseRequestLine");
}

export type StatusLine = { status: number; reason: string };

// Split the first line of a response.
//   <version> <status code> <reason, which may contain spaces>
// parseStatusLine("HTTP/1.1 201 Created")   -> { status: 201, reason: "Created" }
// parseStatusLine("HTTP/1.1 404 Not Found") -> { status: 404, reason: "Not Found" }
export function parseStatusLine(line: string): StatusLine {
  // TODO: everything after the second space is the reason
  throw new Error("TODO：尚未完成 parseStatusLine");
}

// Find the value of one header among the header lines.
// Each line looks like "Name: value". Header names ignore upper and lower
// case, so "content-type" finds "Content-Type". Split each line at the
// FIRST ":" only (a value such as "localhost:3000" has its own colon), and
// trim the spaces around the value. Return undefined when it is not there.
//
// headerValue(["Content-Type: application/json"], "content-type") -> "application/json"
// headerValue(["Host: localhost:3000"], "Host")                   -> "localhost:3000"
// headerValue([], "Accept")                                       -> undefined
export function headerValue(
  lines: readonly string[],
  name: string,
): string | undefined {
  // TODO: loop over the lines, compare names with .toLowerCase()
  throw new Error("TODO：尚未完成 headerValue");
}
