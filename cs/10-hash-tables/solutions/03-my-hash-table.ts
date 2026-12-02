// Reference solution for exercise 03: build your own hash table.

export type Entry = { key: string; value: number };

export type HashTable = { buckets: Entry[][]; size: number };

export function hashText(text: string, bucketCount: number): number {
  let sum = 0;
  for (let i = 0; i < text.length; i++) {
    sum = sum + text.charCodeAt(i);
  }
  return sum % bucketCount;
}

export function createTable(bucketCount: number): HashTable {
  const buckets: Entry[][] = [];
  for (let i = 0; i < bucketCount; i++) {
    buckets.push([]);
  }
  return { buckets, size: 0 };
}

export function setEntry(table: HashTable, key: string, value: number): void {
  const bucket = table.buckets[hashText(key, table.buckets.length)];
  if (bucket === undefined) {
    return;
  }
  for (const entry of bucket) {
    if (entry.key === key) {
      entry.value = value;
      return;
    }
  }
  bucket.push({ key, value });
  table.size = table.size + 1;
}

export function getEntry(table: HashTable, key: string): number | undefined {
  const bucket = table.buckets[hashText(key, table.buckets.length)];
  if (bucket === undefined) {
    return undefined;
  }
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value;
    }
  }
  return undefined;
}

export function grow(table: HashTable): HashTable {
  const bigger = createTable(table.buckets.length * 2);
  for (const bucket of table.buckets) {
    for (const entry of bucket) {
      setEntry(bigger, entry.key, entry.value);
    }
  }
  return bigger;
}
