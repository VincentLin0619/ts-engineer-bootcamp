// Reference solution for exercise 03: the same EasyCard written twice,
// and memoize.

export class EasyCard {
  #balance: number;

  constructor(initialBalance: number) {
    this.#balance = initialBalance;
  }

  get balance(): number {
    return this.#balance;
  }

  topUp(amount: number): void {
    if (amount <= 0) {
      throw new Error("金額必須大於 0");
    }
    this.#balance = this.#balance + amount;
  }

  pay(amount: number): void {
    if (amount <= 0) {
      throw new Error("金額必須大於 0");
    }
    if (amount > this.#balance) {
      throw new Error("餘額不足");
    }
    this.#balance = this.#balance - amount;
  }
}

export type EasyCardFunctions = {
  topUp: (amount: number) => void;
  pay: (amount: number) => void;
  balance: () => number;
};

export function createEasyCard(initialBalance: number): EasyCardFunctions {
  // Only the three functions below can see this variable.
  let balance = initialBalance;
  return {
    topUp: (amount) => {
      if (amount <= 0) {
        throw new Error("金額必須大於 0");
      }
      balance = balance + amount;
    },
    pay: (amount) => {
      if (amount <= 0) {
        throw new Error("金額必須大於 0");
      }
      if (amount > balance) {
        throw new Error("餘額不足");
      }
      balance = balance - amount;
    },
    balance: () => balance,
  };
}

export type Memoized = {
  run: (value: number) => number;
  calls: () => number;
};

export function memoize(fn: (value: number) => number): Memoized {
  const cache = new Map<number, number>();
  let count = 0;
  return {
    run: (value) => {
      const cached = cache.get(value);
      if (cached !== undefined) {
        return cached;
      }
      count = count + 1;
      const result = fn(value);
      cache.set(value, result);
      return result;
    },
    calls: () => count,
  };
}
