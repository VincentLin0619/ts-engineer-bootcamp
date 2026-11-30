// Reference solution for exercise 01.

export class InvalidBodyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBodyError";
  }
}

export class NoteNotFoundError extends Error {
  constructor(id: number) {
    super(`找不到 id 為 ${id} 的筆記`);
    this.name = "NoteNotFoundError";
  }
}

export function statusCodeOf(error: unknown): number {
  if (error instanceof InvalidBodyError) {
    return 400;
  }
  if (error instanceof NoteNotFoundError) {
    return 404;
  }
  // An error nobody planned for is the server's fault.
  return 500;
}

export function toErrorResponse(error: unknown): Response {
  const status = statusCodeOf(error);
  // Only the errors we planned for carry a message meant for the client.
  if (status !== 500 && error instanceof Error) {
    return Response.json({ error: error.message }, { status });
  }
  return Response.json({ error: "伺服器發生未預期的錯誤" }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    const body: unknown = await request.json();
    return body;
  } catch {
    // `catch` without `(error)`: the error object itself is not needed.
    throw new InvalidBodyError("body 必須是合法的 JSON");
  }
}
