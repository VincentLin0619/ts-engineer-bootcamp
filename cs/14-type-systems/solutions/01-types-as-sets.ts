// Reference solution for exercise 01: types as lists of allowed values.

export type AllowedValues = readonly string[];

export function unionOf(a: AllowedValues, b: AllowedValues): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of [...a, ...b]) {
    if (!seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  return result;
}

export function intersectionOf(a: AllowedValues, b: AllowedValues): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of a) {
    const inB = b.some((other) => other === value);
    if (inB && !seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }
  return result;
}

export function isAssignable(
  source: AllowedValues,
  target: AllowedValues,
): boolean {
  return source.every((value) => target.some((other) => other === value));
}
