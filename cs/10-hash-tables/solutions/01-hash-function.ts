// Reference solution for exercise 01: a hash function.

export function charCodeSum(text: string): number {
  let sum = 0;
  for (let i = 0; i < text.length; i++) {
    sum = sum + text.charCodeAt(i);
  }
  return sum;
}

export function hashText(text: string, bucketCount: number): number {
  return charCodeSum(text) % bucketCount;
}

export function placeKeys(
  keys: readonly string[],
  bucketCount: number,
): string[][] {
  const buckets: string[][] = [];
  for (let i = 0; i < bucketCount; i++) {
    buckets.push([]);
  }
  for (const key of keys) {
    const bucket = buckets[hashText(key, bucketCount)];
    if (bucket !== undefined) {
      bucket.push(key);
    }
  }
  return buckets;
}

export function countCollisions(
  keys: readonly string[],
  bucketCount: number,
): number {
  let collisions = 0;
  for (const bucket of placeKeys(keys, bucketCount)) {
    if (bucket.length > 1) {
      collisions = collisions + bucket.length - 1;
    }
  }
  return collisions;
}
