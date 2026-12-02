// Exercise 01: a tokenizer for arithmetic.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/13
//
// source[i] reads the character at position i of a string, like an array
// index: "12+3"[2] is "+". Its type may be undefined: read it into a
// variable first, then check that variable with `if` (or in the `while`
// condition) before using it.

export type TokenKind = "number" | "operator" | "paren";

export type Token = { kind: TokenKind; text: string };

// Whether `char` is exactly one character from "0" to "9". An empty string,
// a string with more than one character, and the full-width "５" are not.
// One way: check that char.length is 1, then look it up in "0123456789"
// with indexOf (from Day 05; it gives -1 when not found).
// isDigit("7") -> true
// isDigit("a") -> false
// isDigit("12") -> false
// isDigit("") -> false
export function isDigit(char: string): boolean {
  // TODO: one character, and one of "0" to "9"
  throw new Error("TODO：尚未完成 isDigit");
}

// Cut `source` into tokens, from left to right:
// - a space " " is skipped and does not become a token;
// - one or more digits in a row become one "number" token: "12" is one
//   token, not two (only whole numbers: "." is not allowed);
// - "+", "-", "*" and "/" each become an "operator" token;
// - "(" and ")" each become a "paren" token;
// - any other character throws an Error with the message
//   `第 N 欄：無法辨識的字元「x」`, where x is the character and N is its
//   column, counted from 1 like the columns in a `bun check` message
//   (column = index + 1).
// tokenize does not check the order of the tokens: "1 2 +" is fine here.
// An empty string, or only spaces, gives [].
// tokenize("12+3")
//   -> [{ kind: "number", text: "12" }, { kind: "operator", text: "+" },
//       { kind: "number", text: "3" }]
// tokenize("(1)")
//   -> [{ kind: "paren", text: "(" }, { kind: "number", text: "1" },
//       { kind: "paren", text: ")" }]
// tokenize("1 + a") -> throws "第 5 欄：無法辨識的字元「a」"
export function tokenize(source: string): Token[] {
  // TODO: a position i, a `while` loop, and an inner loop for the digits
  throw new Error("TODO：尚未完成 tokenize");
}

// How many tokens of the given kind `source` has. Use tokenize; when
// tokenize throws, countTokens throws the same Error.
// countTokens("(1 + 2) * 3", "paren") -> 2
// countTokens("(1 + 2) * 3", "number") -> 3
// countTokens("", "operator") -> 0
export function countTokens(source: string, kind: TokenKind): number {
  // TODO: tokenize, then count
  throw new Error("TODO：尚未完成 countTokens");
}
