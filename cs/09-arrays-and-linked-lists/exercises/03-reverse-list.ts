// Exercise 03: reverse a list, and insert in the middle in O(1).
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/09

export type ListNode = { value: string; next: ListNode | null };

// A new list with the same values in reverse order. Do not change the
// nodes passed in. Walk the list once from the head; for every value,
// put a new node in front of the result you have built so far (the first
// value ends up last). Start the result as null. O(n).
// reverseList(甲 -> 乙 -> 丙) -> 丙 -> 乙 -> 甲
// reverseList(null) -> null
export function reverseList(head: ListNode | null): ListNode | null {
  // TODO: walk once, building the result front-first
  throw new Error("TODO：尚未完成 reverseList");
}

// Insert a new node holding `value` right after `node`, changing the list
// in place. O(1): nothing moves. Order matters: first make the new node
// point to what came after `node`, then make `node` point to the new node.
// With 甲 -> 乙 -> 丙 and node = 乙:
// insertAfter(乙, "新") changes the list to 甲 -> 乙 -> 新 -> 丙
export function insertAfter(node: ListNode, value: string): void {
  // TODO: two assignments, in the right order
  throw new Error("TODO：尚未完成 insertAfter");
}
