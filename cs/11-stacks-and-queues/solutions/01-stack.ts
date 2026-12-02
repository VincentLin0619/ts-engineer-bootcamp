// Reference solution for exercise 01: using a stack.

export function undoTyping(steps: readonly string[]): string {
  const pieces: string[] = [];
  for (const step of steps) {
    if (step === "UNDO") {
      pieces.pop();
    } else {
      pieces.push(step);
    }
  }
  let text = "";
  for (const piece of pieces) {
    text = text + piece;
  }
  return text;
}

export function evaluatePostfix(expression: string): number {
  const stack: number[] = [];
  for (const piece of expression.split(" ")) {
    if (piece === "+" || piece === "-" || piece === "*" || piece === "/") {
      const right = stack.pop();
      const left = stack.pop();
      if (right === undefined || left === undefined) {
        throw new Error(`「${piece}」前面不到兩個數字`);
      }
      if (piece === "+") {
        stack.push(left + right);
      } else if (piece === "-") {
        stack.push(left - right);
      } else if (piece === "*") {
        stack.push(left * right);
      } else {
        stack.push(left / right);
      }
    } else {
      stack.push(Number(piece));
    }
  }
  const answer = stack[0];
  if (stack.length !== 1 || answer === undefined) {
    throw new Error("算完之後應該剛好剩下一個數字");
  }
  return answer;
}
