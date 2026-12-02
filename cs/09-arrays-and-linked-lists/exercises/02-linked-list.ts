// Exercise 02: a linked list.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/09
//
// A node holds a value and a reference to the next node. The last node's
// `next` is null. A list is reached through its first node, the head; an
// empty list is just `null`. None of these functions change the nodes
// passed in.

export type ListNode = { value: string; next: ListNode | null };

// How many nodes the list has. Walk it with a `while` loop:
// start at `head`, move on with `node = node.next` until the node is null.
// For 甲 -> 乙 -> 丙: size(head) -> 3
// size(null) -> 0
export function size(head: ListNode | null): number {
  // TODO: walk the list and count
  throw new Error("TODO：尚未完成 size");
}

// The values of the list, from head to tail, in a new array.
// For 甲 -> 乙 -> 丙: toArray(head) -> ["甲", "乙", "丙"]
// toArray(null) -> []
export function toArray(head: ListNode | null): string[] {
  // TODO: walk the list and push every value
  throw new Error("TODO：尚未完成 toArray");
}

// The value at position `index` (the head is position 0), or undefined
// when the list is shorter than that. You have to walk `index` steps from
// the head: a linked list cannot jump to a position, so this is O(n).
// For 甲 -> 乙 -> 丙: getAt(head, 2) -> "丙", getAt(head, 5) -> undefined
export function getAt(
  head: ListNode | null,
  index: number,
): string | undefined {
  // TODO: walk `index` steps, watching out for the end of the list
  throw new Error("TODO：尚未完成 getAt");
}

// A new list with `value` in front of `head`. O(1): make one new node
// whose `next` is the old head. Nothing else moves.
// prepend(甲 -> 乙, "零") -> 零 -> 甲 -> 乙
// prepend(null, "零") -> 零
export function prepend(head: ListNode | null, value: string): ListNode {
  // TODO: one new node
  throw new Error("TODO：尚未完成 prepend");
}

// Build a list holding `values` in the same order, and return its head
// (or null for an empty array). Hint: build it back to front, starting
// from null and calling `prepend` for the last value first. Or use
// recursion as in CS 08: the head holds the first value, and its `next`
// is the list built from the rest. Either way, a value read by index or
// by destructuring may be undefined: check with `if` before using it.
// fromArray(["甲", "乙", "丙"]) -> 甲 -> 乙 -> 丙
// fromArray([]) -> null
export function fromArray(values: readonly string[]): ListNode | null {
  // TODO: build the nodes
  throw new Error("TODO：尚未完成 fromArray");
}
