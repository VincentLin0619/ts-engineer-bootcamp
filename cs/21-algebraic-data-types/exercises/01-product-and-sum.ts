// Exercise 01: product types, sum types and the `never` check.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/21

// `optionCounts` lists how many options each question on an order form
// has. Every question must be answered (a product type), so the number of
// different orders is all the counts multiplied together. With no
// questions at all there is exactly one order: the empty one, so an empty
// array gives 1.
// countCombinations([5, 5]) -> 25 (5 sugar levels times 5 ice levels)
// countCombinations([2, 3, 4]) -> 24
// countCombinations([]) -> 1
export function countCombinations(optionCounts: readonly number[]): number {
  // TODO: multiply the counts together, starting from 1
  throw new Error("TODO：尚未完成 countCombinations");
}

// This time you pick exactly one option from one of the groups (a sum
// type), so the number of different choices is all the counts added
// together. With no groups there is nothing to pick, so an empty array
// gives 0.
// countChoices([5, 5]) -> 10
// countChoices([1, 1, 1]) -> 3
// countChoices([]) -> 0
export function countChoices(optionCounts: readonly number[]): number {
  // TODO: add the counts together, starting from 0
  throw new Error("TODO：尚未完成 countChoices");
}

// How a customer pays. `kind` tells the three shapes apart, and each kind
// carries its own data.
export type Payment =
  | { kind: "cash" }
  | { kind: "card"; last4: string }
  | { kind: "easycard"; cardId: string; balance: number };

// This function is finished. Call it in the `default` branch of your switch.
export function assertNever(value: never): never {
  throw new Error(`沒有處理到的情況：${JSON.stringify(value)}`);
}

// Describe a payment in one line. Use `switch (payment.kind)` with one case
// per kind, and `default: return assertNever(payment);` at the end (the
// test checks that assertNever is called).
// describePayment({ kind: "cash" }) -> "現金"
// describePayment({ kind: "card", last4: "1234" }) -> "信用卡（末四碼 1234）"
// describePayment({ kind: "easycard", cardId: "0012345678", balance: 150 })
//   -> "悠遊卡 0012345678（餘額 150 元）"
export function describePayment(payment: Payment): string {
  // TODO: one case per kind, then assertNever
  throw new Error("TODO：尚未完成 describePayment");
}
