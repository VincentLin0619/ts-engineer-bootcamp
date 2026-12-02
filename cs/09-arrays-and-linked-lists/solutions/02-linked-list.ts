// Reference solution for exercise 02: a linked list.

export type ListNode = { value: string; next: ListNode | null };

export function size(head: ListNode | null): number {
  let count = 0;
  let node = head;
  while (node !== null) {
    count += 1;
    node = node.next;
  }
  return count;
}

export function toArray(head: ListNode | null): string[] {
  const values: string[] = [];
  let node = head;
  while (node !== null) {
    values.push(node.value);
    node = node.next;
  }
  return values;
}

export function getAt(
  head: ListNode | null,
  index: number,
): string | undefined {
  let node = head;
  let position = 0;
  while (node !== null) {
    if (position === index) {
      return node.value;
    }
    node = node.next;
    position += 1;
  }
  return undefined;
}

export function prepend(head: ListNode | null, value: string): ListNode {
  return { value, next: head };
}

export function fromArray(values: readonly string[]): ListNode | null {
  let head: ListNode | null = null;
  for (let i = values.length - 1; i >= 0; i--) {
    const value = values[i];
    if (value !== undefined) {
      head = prepend(head, value);
    }
  }
  return head;
}
