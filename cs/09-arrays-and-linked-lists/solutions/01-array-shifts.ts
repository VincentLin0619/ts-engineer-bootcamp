// Reference solution for exercise 01: how an array moves its items.

export function addressOf(start: number, index: number, size: number): number {
  return start + index * size;
}

export function insertAt(
  slots: number[],
  index: number,
  value: number,
): number {
  let moves = 0;
  for (let i = slots.length; i > index; i--) {
    const previous = slots[i - 1];
    if (previous !== undefined) {
      slots[i] = previous;
      moves += 1;
    }
  }
  slots[index] = value;
  return moves;
}

export function removeAt(slots: number[], index: number): number {
  let moves = 0;
  for (let i = index; i < slots.length - 1; i++) {
    const following = slots[i + 1];
    if (following !== undefined) {
      slots[i] = following;
      moves += 1;
    }
  }
  slots.pop();
  return moves;
}
