// Reference solution for exercise 01: lend out memory and take it back.

export function allocate(cells: boolean[], size: number): number {
  let runStart = 0;
  let runLength = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === true) {
      runStart = i + 1;
      runLength = 0;
    } else {
      runLength++;
    }
    if (runLength === size) {
      for (let j = runStart; j < runStart + size; j++) {
        cells[j] = true;
      }
      return runStart;
    }
  }
  return -1;
}

export function release(cells: boolean[], start: number, size: number): void {
  for (let i = start; i < start + size; i++) {
    if (cells[i] !== true) {
      throw new Error(`重複釋放：位置 ${i} 已經是空的`);
    }
  }
  for (let i = start; i < start + size; i++) {
    cells[i] = false;
  }
}

export function largestFreeBlock(cells: readonly boolean[]): number {
  let longest = 0;
  let runLength = 0;
  for (const cell of cells) {
    if (cell) {
      runLength = 0;
    } else {
      runLength++;
      if (runLength > longest) {
        longest = runLength;
      }
    }
  }
  return longest;
}
