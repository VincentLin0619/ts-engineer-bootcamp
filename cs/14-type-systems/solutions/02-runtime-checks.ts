// Reference solution for exercise 02: checking values while the program
// runs.

export function typeTag(value: unknown): string {
  if (value === null) {
    return "null";
  }
  if (Array.isArray(value)) {
    return "array";
  }
  return typeof value;
}

export type Field = { name: string; type: "string" | "number" | "boolean" };

export function matchesShape(
  value: unknown,
  fields: readonly Field[],
): boolean {
  if (typeTag(value) !== "object") {
    return false;
  }
  // Checked above: value is an object, not null and not an array.
  const record = value as { [key: string]: unknown };
  return fields.every((field) => typeof record[field.name] === field.type);
}

export function findInvalid(
  values: readonly unknown[],
  fields: readonly Field[],
): number[] {
  const positions: number[] = [];
  for (let i = 0; i < values.length; i++) {
    if (!matchesShape(values[i], fields)) {
      positions.push(i);
    }
  }
  return positions;
}
