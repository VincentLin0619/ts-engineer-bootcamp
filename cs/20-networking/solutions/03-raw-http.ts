// Reference solution for exercise 03: HTTP is just text.

export type ParsedRequest = {
  method: string;
  path: string;
  headers: Map<string, string>;
  body: string;
};

export function parseRequest(text: string): ParsedRequest {
  const blankLine = text.indexOf("\r\n\r\n");
  if (blankLine === -1) {
    throw new Error("找不到標頭結束的空行");
  }
  const head = text.slice(0, blankLine);
  // The body may contain "\r\n" too, so take everything after the blank line.
  const body = text.slice(blankLine + 4);

  const lines = head.split("\r\n");
  const requestLine = lines[0];
  if (requestLine === undefined) {
    throw new Error("不是合法的 request 行");
  }
  const parts = requestLine.split(" ");
  const method = parts[0];
  const path = parts[1];
  if (parts.length !== 3 || method === undefined || path === undefined) {
    throw new Error("不是合法的 request 行");
  }

  const headers = new Map<string, string>();
  for (const line of lines.slice(1)) {
    const colon = line.indexOf(":");
    if (colon === -1) {
      throw new Error(`不是合法的標頭：${line}`);
    }
    // Only the first colon: values such as "localhost:3000" have their own.
    const name = line.slice(0, colon).toLowerCase();
    const value = line.slice(colon + 1).trim();
    headers.set(name, value);
  }
  return { method, path, headers, body };
}

export function buildResponse(
  status: number,
  reason: string,
  body: string,
): string {
  // Content-Length is in bytes: a usual Chinese character is 3 bytes in UTF-8.
  const length = new TextEncoder().encode(body).length;
  return (
    `HTTP/1.1 ${status} ${reason}\r\n` +
    "Content-Type: text/plain; charset=utf-8\r\n" +
    `Content-Length: ${length}\r\n` +
    "\r\n" +
    body
  );
}
