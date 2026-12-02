// Exercise 01: a tiny DNS lookup with a cache.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/20
//
// A DNS record says one of two things:
// - type "A": the IPv4 address of `name` is `value`.
// - type "CNAME": `name` is another name for `value`; look up `value`
//   instead.

export type DnsRecord = { name: string; type: "A" | "CNAME"; value: string };

// The cache: a Map from the name that was asked for to its IP.
export type DnsCache = Map<string, string>;

// Find the IP address of `name` in `records`.
// Look for the record whose `name` is the name you are looking up now
// (when several records have that name, use the first one in the array).
// - No record: throw new Error(`找不到網域：${current}`), where `current`
//   is the name you were looking up at that moment.
// - An "A" record: return its value.
// - A "CNAME" record: look up its value next.
// Follow at most 5 CNAME records. When a 6th CNAME record turns up, stop
// and throw new Error(`CNAME 跳轉超過 5 次：${name}`), with the name that
// was asked for (records that point at each other in a circle end here).
// Hint: keep the name you are looking up now in a `let` variable, and
// count how many CNAME records you have followed. `records.find(...)`
// returns undefined when nothing matches: check it with `if`.
// With these records:
//   { name: "tea.example", type: "A", value: "203.0.113.10" }
//   { name: "www.tea.example", type: "CNAME", value: "tea.example" }
// resolve(records, "tea.example") -> "203.0.113.10"
// resolve(records, "www.tea.example") -> "203.0.113.10"
// resolve(records, "nothing.example") -> throws "找不到網域：nothing.example"
export function resolve(records: readonly DnsRecord[], name: string): string {
  // TODO: loop: find the record, return on "A", move on on "CNAME"
  throw new Error("TODO：尚未完成 resolve");
}

// Return a new, empty cache.
export function createCache(): DnsCache {
  // TODO: an empty Map
  throw new Error("TODO：尚未完成 createCache");
}

// Look up `name`, using the cache first. This changes the cache passed in.
// - `name` is in the cache: return { ip: the cached IP, fromCache: true },
//   without looking at `records` at all (even if `records` has changed).
// - Otherwise: find the IP with `resolve`, store it in the cache under
//   `name`, and return { ip, fromCache: false }. Only `name` itself is
//   stored, not the CNAME names in between.
// When `resolve` throws, let the error through and store nothing.
// `cache.get(name)` returns undefined when `name` is not in the cache:
// check it with `if`.
// resolveWithCache(cache, records, "tea.example")
//   -> { ip: "203.0.113.10", fromCache: false }
// resolveWithCache(cache, records, "tea.example") (asked again)
//   -> { ip: "203.0.113.10", fromCache: true }
export function resolveWithCache(
  cache: DnsCache,
  records: readonly DnsRecord[],
  name: string,
): { ip: string; fromCache: boolean } {
  // TODO: check the cache, otherwise resolve and remember
  throw new Error("TODO：尚未完成 resolveWithCache");
}
