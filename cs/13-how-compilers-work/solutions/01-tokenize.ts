// Reference solution for exercise 01: a tokenizer for arithmetic.

export type TokenKind = "number" | "operator" | "paren";

export type Token = { kind: TokenKind; text: string };

export function isDigit(char: string): boolean {
  return char.length === 1 && "0123456789".indexOf(char) !== -1;
}

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === undefined) {
      // Cannot happen while i < source.length; the check is for TypeScript.
      return tokens;
    }
    if (char === " ") {
      i++;
    } else if (isDigit(char)) {
      // Keep reading while the characters are digits.
      let text = "";
      let current = source[i];
      while (current !== undefined && isDigit(current)) {
        text = text + current;
        i++;
        current = source[i];
      }
      tokens.push({ kind: "number", text });
    } else if (char === "+" || char === "-" || char === "*" || char === "/") {
      tokens.push({ kind: "operator", text: char });
      i++;
    } else if (char === "(" || char === ")") {
      tokens.push({ kind: "paren", text: char });
      i++;
    } else {
      throw new Error(`第 ${i + 1} 欄：無法辨識的字元「${char}」`);
    }
  }
  return tokens;
}

export function countTokens(source: string, kind: TokenKind): number {
  return tokenize(source).filter((token) => token.kind === kind).length;
}
