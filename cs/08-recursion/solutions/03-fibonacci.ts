// Reference solution for exercise 03: the cost of recursion.

export function fibonacci(n: number): number {
  if (n === 0 || n === 1) {
    return n;
  }
  return fibonacci(n - 1) + fibonacci(n - 2);
}

export function countCalls(n: number): number {
  if (n === 0 || n === 1) {
    return 1;
  }
  return 1 + countCalls(n - 1) + countCalls(n - 2);
}

export function fibonacciFast(n: number): number {
  let previous = 0;
  let current = 1;
  if (n === 0) {
    return 0;
  }
  for (let i = 2; i <= n; i++) {
    const next = previous + current;
    previous = current;
    current = next;
  }
  return current;
}
