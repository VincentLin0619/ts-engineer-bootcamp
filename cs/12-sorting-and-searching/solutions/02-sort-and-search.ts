// Reference solution for exercise 02: sorting with toSorted, and binary
// search.

export type Student = { name: string; score: number };

export function sortNumbers(values: readonly number[]): number[] {
  return values.toSorted((a, b) => a - b);
}

export function rankStudents(students: readonly Student[]): Student[] {
  return students.toSorted((a, b) => b.score - a.score);
}

export function findInsertPosition(
  sorted: readonly number[],
  target: number,
): { index: number; looks: number } {
  let left = 0;
  let right = sorted.length;
  let looks = 0;
  while (left < right) {
    looks++;
    const middle = Math.floor((left + right) / 2);
    const value = sorted[middle];
    if (value !== undefined && value < target) {
      left = middle + 1;
    } else {
      right = middle;
    }
  }
  return { index: left, looks };
}
