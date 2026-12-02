// Reference solution for exercise 03: a tiny type checker.

export type BasicType = "number" | "string" | "boolean";

export type Expr = {
  kind: "number" | "string" | "boolean" | "add" | "equals" | "if";
  value?: number | string | boolean;
  args?: Expr[];
};

export function argAt(expr: Expr, index: number): Expr {
  const args = expr.args;
  if (args !== undefined) {
    const child = args[index];
    if (child !== undefined) {
      return child;
    }
  }
  throw new Error(`語法錯誤：${expr.kind} 缺少第 ${index + 1} 個子節點`);
}

export function typeOf(expr: Expr): BasicType {
  switch (expr.kind) {
    case "number":
    case "string":
    case "boolean":
      return expr.kind;
    case "add": {
      const left = typeOf(argAt(expr, 0));
      const right = typeOf(argAt(expr, 1));
      if (left === right && (left === "number" || left === "string")) {
        return left;
      }
      throw new Error(
        `型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 ${left} 和 ${right}`,
      );
    }
    case "equals": {
      const left = typeOf(argAt(expr, 0));
      const right = typeOf(argAt(expr, 1));
      if (left !== right) {
        throw new Error(
          `型別錯誤：equals 的兩邊型別必須相同，拿到 ${left} 和 ${right}`,
        );
      }
      return "boolean";
    }
    case "if": {
      const condition = typeOf(argAt(expr, 0));
      if (condition !== "boolean") {
        throw new Error(`型別錯誤：if 的條件必須是 boolean，拿到 ${condition}`);
      }
      const thenType = typeOf(argAt(expr, 1));
      const elseType = typeOf(argAt(expr, 2));
      if (thenType !== elseType) {
        throw new Error(
          `型別錯誤：if 的兩個分支型別必須相同，拿到 ${thenType} 和 ${elseType}`,
        );
      }
      return thenType;
    }
  }
}
