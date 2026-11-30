// Exercise 03 (optional): idempotent methods and safe retries.
//
// A method is idempotent when sending the same request twice leaves the
// server in the same state as sending it once. When the network drops,
// the client cannot tell whether the request arrived, so only idempotent
// requests may be sent again automatically.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-15

// Is the HTTP method idempotent?
// GET, PUT and DELETE are (see the table in the README).
// POST and PATCH are not guaranteed to be, and an unknown method is not.
// isIdempotent("PUT")   -> true
// isIdempotent("POST")  -> false
// isIdempotent("PATCH") -> false
export function isIdempotent(method: string): boolean {
  // TODO: return whether the method is idempotent
  throw new Error("TODO：尚未完成 isIdempotent");
}

// May the client send the same request again by itself?
// Only when BOTH are true:
//   - the method is idempotent, and
//   - the failure may go away on its own: "network-error", 429 (too many
//     requests) or any 5xx status.
// A 4xx other than 429 is the client's own mistake; sending it again
// gives the same answer. A success needs no retry.
//
// canRetrySafely("GET", "network-error")  -> true
// canRetrySafely("GET", 503)              -> true
// canRetrySafely("GET", 404)              -> false
// canRetrySafely("POST", "network-error") -> false
export function canRetrySafely(
  method: string,
  outcome: number | "network-error",
): boolean {
  // TODO: combine isIdempotent with a check on the outcome
  throw new Error("TODO：尚未完成 canRetrySafely");
}
