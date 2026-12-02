// Reference solution for exercise 01: selection sort and insertion sort.

export function selectionSort(values: readonly number[]): number[] {
  const sorted = [...values];
  for (let i = 0; i < sorted.length; i++) {
    let smallest = i;
    for (let j = i + 1; j < sorted.length; j++) {
      const candidate = sorted[j];
      const best = sorted[smallest];
      if (candidate !== undefined && best !== undefined && candidate < best) {
        smallest = j;
      }
    }
    const here = sorted[i];
    const found = sorted[smallest];
    if (here !== undefined && found !== undefined) {
      sorted[i] = found;
      sorted[smallest] = here;
    }
  }
  return sorted;
}

export function insertionSort(values: readonly number[]): number[] {
  const hand: number[] = [];
  for (const value of values) {
    hand.push(value);
    let place = hand.length - 1;
    let left = hand[place - 1];
    while (left !== undefined && left > value) {
      hand[place] = left;
      place--;
      left = hand[place - 1];
    }
    hand[place] = value;
  }
  return hand;
}

export function isSorted(values: readonly number[]): boolean {
  for (let i = 0; i + 1 < values.length; i++) {
    const current = values[i];
    const next = values[i + 1];
    if (current !== undefined && next !== undefined && current > next) {
      return false;
    }
  }
  return true;
}
