// Reference solution for exercise 03: reverse a list, insert in the middle.

export type ListNode = { value: string; next: ListNode | null };

export function reverseList(head: ListNode | null): ListNode | null {
  let reversed: ListNode | null = null;
  let node = head;
  while (node !== null) {
    reversed = { value: node.value, next: reversed };
    node = node.next;
  }
  return reversed;
}

export function insertAfter(node: ListNode, value: string): void {
  const added: ListNode = { value, next: node.next };
  node.next = added;
}
