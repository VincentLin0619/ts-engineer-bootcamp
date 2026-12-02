// Exercise 02: Big-O.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/07
//
// Part 1 is a quiz written as code: read each snippet, then make its
// function return the snippet's time complexity. `n` is the length of
// `list` (or the number `n` itself in snippet D).

// The ² in "O(n²)" is hard to type: copy it from this line, or let the
// editor complete the text inside the quotes.
export type Complexity = "O(1)" | "O(log n)" | "O(n)" | "O(n²)";

// Snippet A
//   const first = list[0];
export function snippetA(): Complexity {
  // TODO: return the Big-O of snippet A
  throw new Error("TODO：尚未完成 snippetA");
}

// Snippet B
//   let total = 0;
//   for (const value of list) {
//     total += value;
//   }
export function snippetB(): Complexity {
  // TODO: return the Big-O of snippet B
  throw new Error("TODO：尚未完成 snippetB");
}

// Snippet C
//   for (const a of list) {
//     for (const b of list) {
//       console.log(a + b);
//     }
//   }
export function snippetC(): Complexity {
  // TODO: return the Big-O of snippet C
  throw new Error("TODO：尚未完成 snippetC");
}

// Snippet D
//   let rest = n;
//   while (rest > 1) {
//     rest = Math.floor(rest / 2);
//   }
export function snippetD(): Complexity {
  // TODO: return the Big-O of snippet D
  throw new Error("TODO：尚未完成 snippetD");
}

// Snippet E: two loops, one after the other.
//   for (const value of list) {
//     console.log(value);
//   }
//   for (const value of list) {
//     console.log(value * 2);
//   }
export function snippetE(): Complexity {
  // TODO: return the Big-O of snippet E
  throw new Error("TODO：尚未完成 snippetE");
}

// Snippet F: `find` walks the list too.
//   for (const value of list) {
//     const twin = list.find((other) => other === value * 2);
//     console.log(twin);
//   }
export function snippetF(): Complexity {
  // TODO: return the Big-O of snippet F
  throw new Error("TODO：尚未完成 snippetF");
}

// Snippet G: always 100 rounds, however long `list` is.
//   for (let i = 0; i < 100; i++) {
//     console.log(list[0]);
//   }
export function snippetG(): Complexity {
  // TODO: return the Big-O of snippet G
  throw new Error("TODO：尚未完成 snippetG");
}

// Part 2. Return the rough number of steps for `n` items:
// "O(1)" -> 1, "O(log n)" -> Math.log2(n), "O(n)" -> n, "O(n²)" -> n * n.
// estimateSteps("O(n)", 1000) -> 1000
// estimateSteps("O(log n)", 1024) -> 10
export function estimateSteps(complexity: Complexity, n: number): number {
  // TODO: use switch on `complexity`
  throw new Error("TODO：尚未完成 estimateSteps");
}

// Part 3. When the data grows from `from` items to `to` items, how many
// times more steps does it take? Divide the two estimates.
// growthFactor("O(n)", 1000, 2000) -> 2
// growthFactor("O(n²)", 1000, 2000) -> 4
export function growthFactor(
  complexity: Complexity,
  from: number,
  to: number,
): number {
  // TODO: use estimateSteps twice
  throw new Error("TODO：尚未完成 growthFactor");
}
