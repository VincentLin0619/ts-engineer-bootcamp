// Exercise 01: a hash function.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/10
//
// `text.charCodeAt(i)` gives the Unicode number of the character at
// position i: "c".charCodeAt(0) is 99. `a % b` is the remainder of a
// divided by b: 17 % 5 is 2.

// Add up the Unicode numbers of every character in `text`.
// Use a `for` loop over the positions 0 to text.length - 1.
// charCodeSum("cat") -> 99 + 97 + 116 = 312
// charCodeSum("") -> 0
export function charCodeSum(text: string): number {
  // TODO: add up text.charCodeAt(i) for every position i
  throw new Error("TODO：尚未完成 charCodeSum");
}

// The bucket number for `text`: its charCodeSum divided by `bucketCount`,
// keeping only the remainder. The result is always between 0 and
// bucketCount - 1, and the same text always gives the same number.
// hashText("cat", 10) -> 312 % 10 -> 2
// hashText("milk", 10) -> 429 % 10 -> 9
export function hashText(text: string, bucketCount: number): number {
  // TODO: use charCodeSum and %
  throw new Error("TODO：尚未完成 hashText");
}

// Make `bucketCount` empty buckets (an array of empty arrays), then put
// each key, in order, at the end of the bucket hashText picks for it.
// Keys that land in the same bucket stay in the order they came.
// Start with `const buckets: string[][] = [];` so TypeScript knows what the
// buckets hold. A bucket read by index may be undefined: check with `if`
// before using it.
// placeKeys(["cat", "dog", "act"], 5)
//   -> [[], [], ["cat", "act"], [], ["dog"]]
//   ("cat" and "act" both sum to 312; "dog" sums to 314)
export function placeKeys(
  keys: readonly string[],
  bucketCount: number,
): string[][] {
  // TODO: build the empty buckets with a loop, then push each key
  throw new Error("TODO：尚未完成 placeKeys");
}

// How many keys collide: place the keys in order, and count each key that
// lands in a bucket already holding at least one key. Every key in
// `keys` is different.
// countCollisions(["cat", "dog", "act"], 5) -> 1 ("act" joins "cat")
// countCollisions(["cat", "dog"], 5) -> 0
// countCollisions([], 5) -> 0
export function countCollisions(
  keys: readonly string[],
  bucketCount: number,
): number {
  // TODO: count the keys that do not get a bucket to themselves
  throw new Error("TODO：尚未完成 countCollisions");
}
