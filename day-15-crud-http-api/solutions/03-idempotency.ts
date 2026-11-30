// Reference solution for exercise 03.

const IDEMPOTENT_METHODS = ["GET", "HEAD", "PUT", "DELETE", "OPTIONS"];

export function isIdempotent(method: string): boolean {
  return IDEMPOTENT_METHODS.includes(method);
}

export function canRetrySafely(
  method: string,
  outcome: number | "network-error",
): boolean {
  if (!isIdempotent(method)) {
    return false;
  }
  if (outcome === "network-error") {
    return true;
  }
  // 429 and 5xx may succeed later; everything else will not change.
  return outcome === 429 || (outcome >= 500 && outcome <= 599);
}
