// Exercise 03: HTTP is just text. Read a whole request, write a response.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/20
//
// Every line of an HTTP message ends with "\r\n" (two characters). An
// empty line, that is "\r\n\r\n" in the text, ends the headers; whatever
// comes after it is the body.

export type ParsedRequest = {
  method: string;
  path: string;
  headers: Map<string, string>;
  body: string;
};

// Take the full text of a request apart.
// 1. Find the first "\r\n\r\n" with indexOf. Not found: throw
//    new Error("找不到標頭結束的空行"). The text before it is the request
//    line and the headers; everything after it is the body (it may be "",
//    and it may contain "\r\n" itself).
// 2. Split the part before it with .split("\r\n"). The first line is the
//    request line: exactly three parts separated by single spaces (method,
//    path, version). Otherwise throw new Error("不是合法的 request 行").
//    `path` is the second part as it is.
// 3. Every other line is a header "Name: value". Cut it at the first ":"
//    only. Store it in the `headers` Map with the name in lower case
//    (.toLowerCase()) and the value without spaces at either end (.trim()).
//    A line with no ":" throws new Error(`不是合法的標頭：${line}`).
// A value read by index may be undefined: check it with `if`.
// parseRequest("GET /todos HTTP/1.1\r\nHost: localhost:3000\r\n\r\n")
//   -> { method: "GET", path: "/todos",
//        headers: Map { "host" => "localhost:3000" }, body: "" }
export function parseRequest(text: string): ParsedRequest {
  // TODO: find the empty line, then the request line, then each header
  throw new Error("TODO：尚未完成 parseRequest");
}

// Write the full text of a response, every line ending with "\r\n":
//   HTTP/1.1 <status> <reason>
//   Content-Type: text/plain; charset=utf-8
//   Content-Length: <how many bytes the body has in UTF-8>
//   (an empty line)
//   <body>
// Content-Length counts bytes, not characters: use
// new TextEncoder().encode(body).length.
// buildResponse(200, "OK", "你好")
//   -> "HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\n" +
//      "Content-Length: 6\r\n\r\n你好"
export function buildResponse(
  status: number,
  reason: string,
  body: string,
): string {
  // TODO: count the bytes, then put the lines together
  throw new Error("TODO：尚未完成 buildResponse");
}
