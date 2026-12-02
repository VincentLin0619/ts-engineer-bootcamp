// Exercise 03: a calculator with a recursive descent parser.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/13
//
// This file uses tokenize from exercise 01 and evaluate from exercise 02,
// so finish those two first. The tests for the parse functions build their
// own tokens and do not need exercises 01 and 02; only the tests for
// calculate wait for them.
//
// The parser follows three rules, one function per rule:
//   sum     = a product, then any number of ("+" or "-", a product)
//   product = an atom, then any number of ("*" or "/", an atom)
//   atom    = a number, or "(" a sum ")"
// Each function reads tokens through a cursor, moves the cursor past what
// it read, and returns the syntax tree for that part. An operator node is
// { kind: <the operator>, value: 0, left, right }; a number node is
// { kind: "number", value: <the number> }.
//
// Syntax errors throw an Error with one of these messages:
//   語法錯誤：算式不完整     parseAtom finds no token left
//   語法錯誤：不應該出現「x」 parseAtom finds the token x, which is an
//                            operator or ")"
//   語法錯誤：缺少「)」       after "(" and a sum, the next token is not ")"
//   語法錯誤：多出了「x」     parse finished a sum, but the token x is left

import type { Token } from "./01-tokenize.ts";
import { tokenize } from "./01-tokenize.ts";
import type { SyntaxNode } from "./02-syntax-tree.ts";
import { evaluate } from "./02-syntax-tree.ts";

// Where the parser is in the token list: `position` is the index of the
// next token to read. The functions below change `position`.
export type Cursor = { tokens: readonly Token[]; position: number };

// Given: the next token, without moving the cursor. undefined when no
// tokens are left.
export function peek(cursor: Cursor): Token | undefined {
  return cursor.tokens[cursor.position];
}

// Given: the next token, and move the cursor past it. undefined (and no
// move) when no tokens are left.
export function next(cursor: Cursor): Token | undefined {
  const token = cursor.tokens[cursor.position];
  if (token !== undefined) {
    cursor.position = cursor.position + 1;
  }
  return token;
}

// sum: read a product with parseProduct. Then, while the next token
// (peek) is "+" or "-": move past it (next), read another product, and
// make an operator node whose `left` is everything read so far and whose
// `right` is the new product. This makes 8 - 3 - 2 into (8 - 3) - 2.
// When the next token is anything else, or there is none, stop and return
// the tree; that token is not read and stays for whoever called you.
// Check that the peeked token is not undefined and that its `text` is
// "+" or "-" in the same condition; then TypeScript lets that `text` be
// the node's `kind`.
// tokens of "1 + 2 * 3" -> + with left 1 and right (2 * 3)
export function parseSum(cursor: Cursor): SyntaxNode {
  // TODO: one product, then a `while` loop for "+" and "-"
  throw new Error("TODO：尚未完成 parseSum");
}

// product: the same as parseSum, with parseAtom instead of parseProduct,
// and "*" or "/" instead of "+" or "-".
// tokens of "2 * 3 / 4" -> / with left (2 * 3) and right 4
export function parseProduct(cursor: Cursor): SyntaxNode {
  // TODO: one atom, then a `while` loop for "*" and "/"
  throw new Error("TODO：尚未完成 parseProduct");
}

// atom: read one token with next.
// - No token: throw 語法錯誤：算式不完整
// - A "number" token: return a number node; Number(text) turns the text
//   into a number.
// - "(": read a sum with parseSum, then read one more token; if it is not
//   ")" (or there is none), throw 語法錯誤：缺少「)」. Otherwise return the
//   sum's tree: the brackets only change the shape of the tree, they do
//   not become nodes.
// - Anything else (an operator or ")"): throw 語法錯誤：不應該出現「x」
//   with the token's text as x.
// tokens of "42" -> { kind: "number", value: 42 }
export function parseAtom(cursor: Cursor): SyntaxNode {
  // TODO: next, then one `if` for each case
  throw new Error("TODO：尚未完成 parseAtom");
}

// Make a cursor at position 0 and read a sum. If a token is still left,
// throw 語法錯誤：多出了「x」 with that token's text as x. Return the tree.
// An empty token list throws 語法錯誤：算式不完整 (from parseAtom).
// The token list passed in is not changed.
export function parse(tokens: readonly Token[]): SyntaxNode {
  // TODO: a cursor, parseSum, then check nothing is left
  throw new Error("TODO：尚未完成 parse");
}

// The whole pipeline: tokenize, then parse, then evaluate. Errors from any
// step are thrown as they are.
// calculate("1 + 2 * 3") -> 7
// calculate("(1 + 2) * 3") -> 9
// calculate("1 + a") -> throws "第 5 欄：無法辨識的字元「a」"
// calculate("1 +") -> throws "語法錯誤：算式不完整"
export function calculate(source: string): number {
  // TODO: three steps in a row
  throw new Error("TODO：尚未完成 calculate");
}
