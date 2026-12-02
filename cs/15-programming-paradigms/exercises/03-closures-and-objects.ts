// Exercise 03 (optional): the same EasyCard written twice, and memoize.
//
// Replace the `throw new Error(...)` lines, then run: bun test cs/15
//
// Part 1: one EasyCard as a class with a `#` private field, and one as a
// closure. Both must pass the same tests. The rules for both:
// - topUp(amount) adds `amount` to the balance; pay(amount) takes it off.
// - When `amount` is 0 or negative, topUp and pay throw
//   new Error("金額必須大於 0").
// - When `amount` is more than the balance, pay throws
//   new Error("餘額不足"). Paying exactly the whole balance is fine.
// - Check the rules first and change the balance only after every rule
//   passes, so after a throw the balance is what it was before the call.
// - Every card has its own balance: using one card never changes another.
//
//   const card = new EasyCard(100);   or   const card = createEasyCard(100);
//   card.topUp(50);                         card.topUp(50);
//   card.pay(30);                           card.pay(30);
//   card.balance        -> 120              card.balance()      -> 120
//   card.pay(500);      // throws Error("餘額不足"), balance stays 120

// Class version. The constructor takes `initialBalance` as the starting
// balance. Keep the balance in a private field named `#balance`: the test
// checks. `balance` is a getter, so it is read without (); topUp and pay
// are methods.
export class EasyCard {
  // TODO: declare a private field named `#balance` with the type number

  constructor(initialBalance: number) {
    // TODO: store initialBalance in the private field
    throw new Error("TODO：尚未完成 EasyCard 的建構子");
  }

  get balance(): number {
    // TODO: return the private balance
    throw new Error("TODO：尚未完成 balance");
  }

  topUp(amount: number): void {
    // TODO: check the amount, then update the private balance
    throw new Error("TODO：尚未完成 topUp");
  }

  pay(amount: number): void {
    // TODO: check both rules, then update the private balance
    throw new Error("TODO：尚未完成 pay");
  }
}

export type EasyCardFunctions = {
  topUp: (amount: number) => void;
  pay: (amount: number) => void;
  balance: () => number;
};

// Closure version. Keep the money in a `let` variable inside
// createEasyCard. Do not name that variable `balance`: the function that
// reads it is called balance. Name it, for example, `money`. Return an
// object written out in full, the same way as createStampCard in section 5
// of the README: { topUp: (amount) => { ... }, pay: (amount) => { ... },
// balance: () => money }. All three functions use that one variable; the
// object's type is EasyCardFunctions above. The object has nothing else in
// it (the test checks with Object.keys that it has only these three
// properties), so the only way to read the balance is to call balance().
export function createEasyCard(initialBalance: number): EasyCardFunctions {
  // TODO: one `let money`, then return { topUp: ..., pay: ..., balance: ... }
  throw new Error("TODO：尚未完成 createEasyCard");
}

// Part 2: memoize (CS 08 called it memoization).
export type Memoized = {
  run: (value: number) => number;
  calls: () => number;
};

// Return an object with two functions, { run, calls }. Its type is
// Memoized above: run is (value: number) => number, calls is () => number.
// - run(value) returns fn(value), and remembers every answer in a
//   Map<number, number> (CS 10: new Map<number, number>()). When `value`
//   has been seen before, return the remembered answer without calling
//   `fn` again.
// - calls() returns how many times `fn` has really been called so far;
//   right after memoize, before any run, it is 0.
// An answer of 0 counts as remembered too: read the Map with `get`, then
// check `if (cached !== undefined)`. Every call to memoize has its own Map
// and its own count.
//   const square = memoize((x) => x * x);
//   square.run(4) -> 16    (fn is called)
//   square.run(4) -> 16    (remembered, fn is not called)
//   square.calls() -> 1
export function memoize(fn: (value: number) => number): Memoized {
  // TODO: one Map, one `let` count, then return { run, calls }
  throw new Error("TODO：尚未完成 memoize");
}
