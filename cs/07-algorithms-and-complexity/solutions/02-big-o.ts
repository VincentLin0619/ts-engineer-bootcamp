// Reference solution for exercise 02: Big-O.

export type Complexity = "O(1)" | "O(log n)" | "O(n)" | "O(n²)";

// Reading one slot by index does not depend on the length.
export function snippetA(): Complexity {
  return "O(1)";
}

// One loop over the list.
export function snippetB(): Complexity {
  return "O(n)";
}

// A loop inside a loop: n rounds of n rounds.
export function snippetC(): Complexity {
  return "O(n²)";
}

// The number is halved every round.
export function snippetD(): Complexity {
  return "O(log n)";
}

// n + n = 2n steps, and constants are dropped.
export function snippetE(): Complexity {
  return "O(n)";
}

// `find` is a hidden loop inside the loop.
export function snippetF(): Complexity {
  return "O(n²)";
}

// 100 rounds no matter how long the list is.
export function snippetG(): Complexity {
  return "O(1)";
}

export function estimateSteps(complexity: Complexity, n: number): number {
  switch (complexity) {
    case "O(1)":
      return 1;
    case "O(log n)":
      return Math.log2(n);
    case "O(n)":
      return n;
    case "O(n²)":
      return n * n;
  }
}

export function growthFactor(
  complexity: Complexity,
  from: number,
  to: number,
): number {
  return estimateSteps(complexity, to) / estimateSteps(complexity, from);
}
