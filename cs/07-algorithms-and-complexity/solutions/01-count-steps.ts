// Reference solution for exercise 01: count steps.

/** An answer together with how many times the innermost loop body ran. */
export type Counted = { answer: number; steps: number };

export function sumAll(values: readonly number[]): Counted {
  let steps = 0;
  let total = 0;
  for (const value of values) {
    steps += 1;
    total += value;
  }
  return { answer: total, steps };
}

export function countPairsWithSum(
  values: readonly number[],
  target: number,
): Counted {
  let steps = 0;
  let count = 0;
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      steps += 1;
      const first = values[i];
      const second = values[j];
      if (
        first !== undefined &&
        second !== undefined &&
        first + second === target
      ) {
        count += 1;
      }
    }
  }
  return { answer: count, steps };
}

export function countHalvings(n: number): number {
  let steps = 0;
  let current = n;
  while (current > 1) {
    steps += 1;
    current = Math.floor(current / 2);
  }
  return steps;
}
