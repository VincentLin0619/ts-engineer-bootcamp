// Exercise 01: check input that comes from outside the program.
//
// A request body and the ":id" part of a path are written by the client,
// not by you. TypeScript cannot check them, so your code has to.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-15

// This class is finished. Do not change it.
// The request breaks a rule.
export class InvalidBodyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBodyError";
  }
}

export type NewNote = { text: string; pinned: boolean };

// Check a request body whose type is `unknown` and return a NewNote.
// Rules, checked in this order:
//   1. body must be an object and not null
//        otherwise throw new InvalidBodyError("body 必須是 JSON 物件")
//   2. body.text must be a string
//        otherwise throw new InvalidBodyError("text 必須是文字")
//   3. body.pinned is optional. When it is missing, use false.
//      When it is present it must be a boolean
//        otherwise throw new InvalidBodyError("pinned 必須是 true 或 false")
//
// parseNewNote({ text: "記得帶傘" })               -> { text: "記得帶傘", pinned: false }
// parseNewNote({ text: "記得帶傘", pinned: true }) -> { text: "記得帶傘", pinned: true }
// parseNewNote({ text: 42 })                      -> throws InvalidBodyError
export function parseNewNote(body: unknown): NewNote {
  // TODO: check the body step by step, then return the NewNote
  throw new Error("TODO：尚未完成 parseNewNote");
}

// Turn the ":id" part of a path into a number. It always arrives as text.
// Only whole numbers from 1 up are valid ids.
// Otherwise throw new InvalidBodyError("id 必須是正整數").
//
// parseNoteId("42")  -> 42
// parseNoteId("abc") -> throws InvalidBodyError
// parseNoteId("0")   -> throws InvalidBodyError
// parseNoteId("1.5") -> throws InvalidBodyError
export function parseNoteId(text: string): number {
  // TODO: convert with Number(), then check it with Number.isInteger
  throw new Error("TODO：尚未完成 parseNoteId");
}
