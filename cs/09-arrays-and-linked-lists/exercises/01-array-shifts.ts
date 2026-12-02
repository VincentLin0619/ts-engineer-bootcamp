// Exercise 01: how an array moves its items.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/09
//
// An array keeps its items in one row of memory, next to each other.
// These functions copy what happens inside the computer, so `insertAt`
// and `removeAt` change the array passed in on purpose. In everyday code
// keep following Day 04 and return new arrays instead.

// The memory address of item `index`, when the array starts at address
// `start` and every item takes `size` bytes. One multiplication and one
// addition, however long the array is: this is why reading by index is O(1).
// addressOf(1000, 3, 8) -> 1024
// addressOf(1000, 0, 8) -> 1000
export function addressOf(start: number, index: number, size: number): number {
  // TODO: start plus index times size
  throw new Error("TODO：尚未完成 addressOf");
}

// Put `value` at position `index` (0 to slots.length) and return how many
// items had to move. Do not use splice. Make room by moving items one
// place to the right, starting from the last one: with a `for` loop, `i`
// goes from slots.length down to index + 1 and copies slots[i - 1] into
// slots[i]. Every copy is one move. Then put `value` into slots[index].
// Values read by index may be undefined: check with `if` before copying.
// With slots = [10, 20, 30, 40]:
// insertAt(slots, 1, 15) -> 3, and slots becomes [10, 15, 20, 30, 40]
// insertAt(slots, 4, 50) on [10, 20, 30, 40] -> 0 (nothing moves)
export function insertAt(
  slots: number[],
  index: number,
  value: number,
): number {
  // TODO: move items right from the end, then place the value
  throw new Error("TODO：尚未完成 insertAt");
}

// Take out the item at position `index` (0 to slots.length - 1) and return
// how many items had to move. Do not use splice. Close the gap by moving
// every later item one place to the left: with a `for` loop, `i` goes from
// index up to slots.length - 2 and copies slots[i + 1] into slots[i].
// Every copy is one move. Then `slots.pop()` drops the last slot, which
// is now a duplicate.
// With slots = [10, 20, 30, 40]:
// removeAt(slots, 1) -> 2, and slots becomes [10, 30, 40]
// removeAt(slots, 3) on [10, 20, 30, 40] -> 0
export function removeAt(slots: number[], index: number): number {
  // TODO: move later items left, then pop the last slot
  throw new Error("TODO：尚未完成 removeAt");
}
