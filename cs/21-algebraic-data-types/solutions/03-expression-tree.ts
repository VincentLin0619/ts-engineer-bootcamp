// Reference solution for exercise 03: a recursive sum type, the expression
// tree.

export type Expr =
  | { kind: "num"; value: number }
  | { kind: "add" | "mul"; left: Expr; right: Expr }
  | { kind: "neg"; operand: Expr };

export function assertNever(value: never): never {
  throw new Error(`沒有處理到的情況：${JSON.stringify(value)}`);
}

export function evaluate(expr: Expr): number {
  switch (expr.kind) {
    case "num":
      return expr.value;
    case "add":
      return evaluate(expr.left) + evaluate(expr.right);
    case "mul":
      return evaluate(expr.left) * evaluate(expr.right);
    case "neg":
      return -evaluate(expr.operand);
    default:
      return assertNever(expr);
  }
}

export function show(expr: Expr): string {
  switch (expr.kind) {
    case "num":
      return `${expr.value}`;
    case "add":
      return `(${show(expr.left)} + ${show(expr.right)})`;
    case "mul":
      return `(${show(expr.left)} * ${show(expr.right)})`;
    case "neg":
      return `-${show(expr.operand)}`;
    default:
      return assertNever(expr);
  }
}

// True when `expr` is the number `value`.
function isNumber(expr: Expr, value: number): boolean {
  return expr.kind === "num" && expr.value === value;
}

export function simplify(expr: Expr): Expr {
  switch (expr.kind) {
    case "num":
      return expr;
    case "neg":
      return { kind: "neg", operand: simplify(expr.operand) };
    case "add": {
      const left = simplify(expr.left);
      const right = simplify(expr.right);
      if (left.kind === "num" && right.kind === "num") {
        return { kind: "num", value: left.value + right.value };
      }
      if (isNumber(left, 0)) {
        return right;
      }
      if (isNumber(right, 0)) {
        return left;
      }
      return { kind: "add", left, right };
    }
    case "mul": {
      const left = simplify(expr.left);
      const right = simplify(expr.right);
      if (left.kind === "num" && right.kind === "num") {
        return { kind: "num", value: left.value * right.value };
      }
      if (isNumber(left, 0) || isNumber(right, 0)) {
        return { kind: "num", value: 0 };
      }
      if (isNumber(left, 1)) {
        return right;
      }
      if (isNumber(right, 1)) {
        return left;
      }
      return { kind: "mul", left, right };
    }
    default:
      return assertNever(expr);
  }
}
