// Reference solution for exercise 01.

export class InvalidBodyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBodyError";
  }
}

export type NewNote = { text: string; pinned: boolean };

export function parseNewNote(body: unknown): NewNote {
  // 1. typeof null is "object" too, so null needs its own check.
  if (typeof body !== "object" || body === null) {
    throw new InvalidBodyError("body 必須是 JSON 物件");
  }
  // 2. `in` proves the property exists, typeof proves it is text.
  if (!("text" in body) || typeof body.text !== "string") {
    throw new InvalidBodyError("text 必須是文字");
  }
  // 3. A missing pinned falls back to false.
  const pinned = "pinned" in body ? body.pinned : false;
  if (typeof pinned !== "boolean") {
    throw new InvalidBodyError("pinned 必須是 true 或 false");
  }
  return { text: body.text, pinned };
}

export function parseNoteId(text: string): number {
  // Number("") is 0 and Number("abc") is NaN; both fail the checks below.
  const id = Number(text);
  if (!Number.isInteger(id) || id < 1) {
    throw new InvalidBodyError("id 必須是正整數");
  }
  return id;
}
