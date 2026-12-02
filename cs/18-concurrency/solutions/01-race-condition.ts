// Reference solution for exercise 01: a race condition, step by step.

export function runSchedule(schedule: string): number {
  let count = 0;
  let tempA = 0;
  let tempB = 0;
  let stepsA = 0;
  let stepsB = 0;
  for (const turn of schedule) {
    if (turn === "A") {
      if (stepsA === 0) {
        tempA = count;
      } else {
        count = tempA + 1;
      }
      stepsA++;
    } else {
      if (stepsB === 0) {
        tempB = count;
      } else {
        count = tempB + 1;
      }
      stepsB++;
    }
  }
  return count;
}

export function interleavings(a: number, b: number): string[] {
  if (a === 0 && b === 0) {
    return [""];
  }
  const result: string[] = [];
  if (a > 0) {
    for (const rest of interleavings(a - 1, b)) {
      result.push(`A${rest}`);
    }
  }
  if (b > 0) {
    for (const rest of interleavings(a, b - 1)) {
      result.push(`B${rest}`);
    }
  }
  return result;
}

export function possibleResults(): number[] {
  const seen = new Set<number>();
  const results: number[] = [];
  for (const schedule of interleavings(2, 2)) {
    const count = runSchedule(schedule);
    if (!seen.has(count)) {
      seen.add(count);
      results.push(count);
    }
  }
  return results.toSorted((x, y) => x - y);
}
