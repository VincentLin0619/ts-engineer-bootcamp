// Reference solution for exercise 02: walking a syntax tree.

export type Operator = "+" | "-" | "*" | "/";

export type SyntaxNode = {
  kind: "number" | Operator;
  value: number;
  left?: SyntaxNode;
  right?: SyntaxNode;
};

export function evaluate(node: SyntaxNode): number {
  if (node.kind === "number") {
    return node.value;
  }
  if (node.left === undefined || node.right === undefined) {
    throw new Error("語法樹不完整");
  }
  const left = evaluate(node.left);
  const right = evaluate(node.right);
  switch (node.kind) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return left / right;
  }
}

export function countNodes(node: SyntaxNode): number {
  let count = 1;
  if (node.left !== undefined) {
    count = count + countNodes(node.left);
  }
  if (node.right !== undefined) {
    count = count + countNodes(node.right);
  }
  return count;
}

export function toText(node: SyntaxNode): string {
  if (node.kind === "number") {
    return String(node.value);
  }
  if (node.left === undefined || node.right === undefined) {
    throw new Error("語法樹不完整");
  }
  return `(${toText(node.left)} ${node.kind} ${toText(node.right)})`;
}
