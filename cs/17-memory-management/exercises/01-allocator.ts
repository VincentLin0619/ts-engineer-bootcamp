// Exercise 01: lend out memory and take it back.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/17
//
// The memory is an array of cells: `true` means the cell is in use,
// `false` means it is free. To stay close to how a real allocator works,
// allocate and release change the array passed in.
// Reading a cell by index gives `boolean | undefined`. Compare it with
// `true` (cells[i] === true means "in use") and you do not need a
// separate check for undefined.

// First fit: from the left, find the first run of `size` free cells in a
// row. Mark those cells as in use (true) and return the position of the
// first one. When no run is long enough, return -1 and leave `cells`
// unchanged. `size` is always 1 or more.
// cells = [true, false, false, true, false, false, false]
// allocate(cells, 2) -> 1
//   cells is now [true, true, true, true, false, false, false]
// allocate(cells, 4) -> -1 (at most 3 free cells in a row)
export function allocate(cells: boolean[], size: number): number {
  // TODO: count free cells in a row; when the count reaches size, mark them
  throw new Error("TODO：尚未完成 allocate");
}

// Mark the `size` cells starting at `start` as free (false). The range is
// always inside the array. If any cell in the range is already free, that
// is a double free: throw an Error with the message
// "重複釋放：位置 N 已經是空的", where N is the first free position in the
// range, and leave `cells` unchanged (check the whole range before you
// change anything).
// cells = [true, true, true, false]
// release(cells, 0, 2) -> cells is now [false, false, true, false]
// release(cells, 1, 2) -> throws "重複釋放：位置 1 已經是空的"
export function release(cells: boolean[], start: number, size: number): void {
  // TODO: first check every cell in the range, then free them
  throw new Error("TODO：尚未完成 release");
}

// The length of the longest run of free cells in a row. Return 0 when no
// cell is free or the array is empty.
// largestFreeBlock([false, true, false, false, true, false]) -> 2
export function largestFreeBlock(cells: readonly boolean[]): number {
  // TODO: count free cells in a row, and remember the longest count
  throw new Error("TODO：尚未完成 largestFreeBlock");
}
