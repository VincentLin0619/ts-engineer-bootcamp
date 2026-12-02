// Exercise 03: build your own hash table.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/10
//
// The table keeps `buckets`, an array of small arrays. Each entry goes
// into the bucket that `hashText` picks for its key; entries that collide
// share a bucket (this is called chaining). `size` is how many entries the
// table holds. To keep the exercise close to how a hash table works
// inside, `setEntry` changes the table passed in.

export type Entry = { key: string; value: number };

export type HashTable = { buckets: Entry[][]; size: number };

// Already done for you: the same hash function as exercise 01.
export function hashText(text: string, bucketCount: number): number {
  let sum = 0;
  for (let i = 0; i < text.length; i++) {
    sum = sum + text.charCodeAt(i);
  }
  return sum % bucketCount;
}

// An empty table with `bucketCount` empty buckets and size 0. Start with
// `const buckets: Entry[][] = [];` so TypeScript knows what the buckets hold.
// createTable(3) -> { buckets: [[], [], []], size: 0 }
export function createTable(bucketCount: number): HashTable {
  // TODO: build the empty buckets with a loop
  throw new Error("TODO：尚未完成 createTable");
}

// Store `value` under `key`. Find the bucket with hashText (the number of
// buckets is table.buckets.length). If an entry with this key is already
// in that bucket, change its value; otherwise push a new entry and add 1
// to table.size. A bucket read by index may be undefined: check with `if`.
// setEntry(table, "milk", 3); setEntry(table, "milk", 5)
//   -> one entry { key: "milk", value: 5 }, size 1
export function setEntry(table: HashTable, key: string, value: number): void {
  // TODO: find the bucket, then update or push
  throw new Error("TODO：尚未完成 setEntry");
}

// The value stored under `key`, or undefined when there is none. Look
// only inside the one bucket hashText picks.
// getEntry(table, "milk") -> 5
// getEntry(table, "bread") -> undefined
export function getEntry(table: HashTable, key: string): number | undefined {
  // TODO: find the bucket, then compare keys
  throw new Error("TODO：尚未完成 getEntry");
}

// A new table with twice as many buckets, holding every entry of `table`.
// Each entry has to be placed again, because hashText gives a different
// bucket when the number of buckets changes. Do not change `table`, and do
// not put its entry objects into the new table: make new { key, value }
// objects (setEntry does this for you).
// grow(a table with 4 buckets and 3 entries)
//   -> a new table with 8 buckets and the same 3 entries, size 3
export function grow(table: HashTable): HashTable {
  // TODO: createTable, then setEntry for every entry of every bucket
  throw new Error("TODO：尚未完成 grow");
}
