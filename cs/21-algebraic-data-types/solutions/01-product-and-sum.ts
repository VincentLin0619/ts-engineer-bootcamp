// Reference solution for exercise 01: product types, sum types and the
// `never` check.

export function countCombinations(optionCounts: readonly number[]): number {
  let total = 1;
  for (const count of optionCounts) {
    total = total * count;
  }
  return total;
}

export function countChoices(optionCounts: readonly number[]): number {
  let total = 0;
  for (const count of optionCounts) {
    total = total + count;
  }
  return total;
}

export type Payment =
  | { kind: "cash" }
  | { kind: "card"; last4: string }
  | { kind: "easycard"; cardId: string; balance: number };

export function assertNever(value: never): never {
  throw new Error(`沒有處理到的情況：${JSON.stringify(value)}`);
}

export function describePayment(payment: Payment): string {
  switch (payment.kind) {
    case "cash":
      return "現金";
    case "card":
      // Narrowed to { kind: "card"; last4: string }
      return `信用卡（末四碼 ${payment.last4}）`;
    case "easycard":
      // Narrowed to { kind: "easycard"; cardId: string; balance: number }
      return `悠遊卡 ${payment.cardId}（餘額 ${payment.balance} 元）`;
    default:
      // Every kind is handled, so `payment` is never here.
      return assertNever(payment);
  }
}
