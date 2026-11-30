// Reference solution for exercise 01.

export type RequestLine = { method: string; path: string; query: string };

export function parseRequestLine(line: string): RequestLine {
  const [method, target, version, ...rest] = line.split(" ");
  if (
    method === undefined ||
    target === undefined ||
    version === undefined ||
    rest.length > 0
  ) {
    throw new Error("不是合法的 request 行");
  }
  const questionMark = target.indexOf("?");
  if (questionMark === -1) {
    return { method, path: target, query: "" };
  }
  return {
    method,
    path: target.slice(0, questionMark),
    query: target.slice(questionMark + 1),
  };
}

export type StatusLine = { status: number; reason: string };

export function parseStatusLine(line: string): StatusLine {
  // The reason may contain spaces, so keep everything after the status.
  const [, status = "", ...reason] = line.split(" ");
  return { status: Number(status), reason: reason.join(" ") };
}

export function headerValue(
  lines: readonly string[],
  name: string,
): string | undefined {
  for (const line of lines) {
    const colon = line.indexOf(":");
    if (colon === -1) {
      continue;
    }
    const lineName = line.slice(0, colon);
    if (lineName.toLowerCase() === name.toLowerCase()) {
      return line.slice(colon + 1).trim();
    }
  }
  return undefined;
}
