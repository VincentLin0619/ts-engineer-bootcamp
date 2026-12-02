// Reference solution for exercise 03: a calculator with a recursive
// descent parser.

import type { Token } from "./01-tokenize.ts";
import { tokenize } from "./01-tokenize.ts";
import type { SyntaxNode } from "./02-syntax-tree.ts";
import { evaluate } from "./02-syntax-tree.ts";

export type Cursor = { tokens: readonly Token[]; position: number };

export function peek(cursor: Cursor): Token | undefined {
  return cursor.tokens[cursor.position];
}

export function next(cursor: Cursor): Token | undefined {
  const token = cursor.tokens[cursor.position];
  if (token !== undefined) {
    cursor.position = cursor.position + 1;
  }
  return token;
}

export function parseSum(cursor: Cursor): SyntaxNode {
  let tree = parseProduct(cursor);
  let token = peek(cursor);
  while (token !== undefined && (token.text === "+" || token.text === "-")) {
    next(cursor);
    const right = parseProduct(cursor);
    // Everything read so far becomes the left side: left-associative.
    tree = { kind: token.text, value: 0, left: tree, right };
    token = peek(cursor);
  }
  return tree;
}

export function parseProduct(cursor: Cursor): SyntaxNode {
  let tree = parseAtom(cursor);
  let token = peek(cursor);
  while (token !== undefined && (token.text === "*" || token.text === "/")) {
    next(cursor);
    const right = parseAtom(cursor);
    tree = { kind: token.text, value: 0, left: tree, right };
    token = peek(cursor);
  }
  return tree;
}

export function parseAtom(cursor: Cursor): SyntaxNode {
  const token = next(cursor);
  if (token === undefined) {
    throw new Error("語法錯誤：算式不完整");
  }
  if (token.kind === "number") {
    return { kind: "number", value: Number(token.text) };
  }
  if (token.text === "(") {
    const inside = parseSum(cursor);
    const closing = next(cursor);
    if (closing === undefined || closing.text !== ")") {
      throw new Error("語法錯誤：缺少「)」");
    }
    return inside;
  }
  throw new Error(`語法錯誤：不應該出現「${token.text}」`);
}

export function parse(tokens: readonly Token[]): SyntaxNode {
  const cursor: Cursor = { tokens, position: 0 };
  const tree = parseSum(cursor);
  const extra = peek(cursor);
  if (extra !== undefined) {
    throw new Error(`語法錯誤：多出了「${extra.text}」`);
  }
  return tree;
}

export function calculate(source: string): number {
  return evaluate(parse(tokenize(source)));
}
