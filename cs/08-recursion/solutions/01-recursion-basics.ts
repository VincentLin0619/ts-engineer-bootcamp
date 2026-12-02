// Reference solution for exercise 01: recursion basics.

export function factorial(n: number): number {
  if (n === 0) {
    return 1;
  }
  return n * factorial(n - 1);
}

export function power(base: number, exponent: number): number {
  if (exponent === 0) {
    return 1;
  }
  return base * power(base, exponent - 1);
}

export function repeatText(text: string, times: number): string {
  if (times === 0) {
    return "";
  }
  return text + repeatText(text, times - 1);
}

export function sumList(values: readonly number[]): number {
  const [first, ...rest] = values;
  if (first === undefined) {
    return 0;
  }
  return first + sumList(rest);
}
