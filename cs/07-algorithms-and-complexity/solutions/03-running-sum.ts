// Reference solution for exercise 03: two ways to compute a running sum.

export type RunningSum = { sums: number[]; steps: number };

export function runningSumSlow(values: readonly number[]): RunningSum {
  const sums: number[] = [];
  let steps = 0;
  for (let i = 0; i < values.length; i++) {
    let total = 0;
    for (let j = 0; j <= i; j++) {
      steps += 1;
      const value = values[j];
      if (value !== undefined) {
        total += value;
      }
    }
    sums.push(total);
  }
  return { sums, steps };
}

export function runningSumFast(values: readonly number[]): RunningSum {
  const sums: number[] = [];
  let steps = 0;
  let total = 0;
  for (const value of values) {
    steps += 1;
    total += value;
    sums.push(total);
  }
  return { sums, steps };
}
