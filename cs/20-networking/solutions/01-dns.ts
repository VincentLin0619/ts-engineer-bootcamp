// Reference solution for exercise 01: a tiny DNS lookup with a cache.

export type DnsRecord = { name: string; type: "A" | "CNAME"; value: string };

export type DnsCache = Map<string, string>;

const MAX_CNAME_JUMPS = 5;

function findRecord(
  records: readonly DnsRecord[],
  name: string,
): DnsRecord | undefined {
  return records.find((record) => record.name === name);
}

export function resolve(records: readonly DnsRecord[], name: string): string {
  let current = name;
  let jumps = 0;
  let record = findRecord(records, current);
  // A CNAME says "look up this other name instead".
  while (record !== undefined && record.type === "CNAME") {
    if (jumps === MAX_CNAME_JUMPS) {
      throw new Error(`CNAME 跳轉超過 ${MAX_CNAME_JUMPS} 次：${name}`);
    }
    jumps++;
    current = record.value;
    record = findRecord(records, current);
  }
  if (record === undefined) {
    throw new Error(`找不到網域：${current}`);
  }
  return record.value;
}

export function createCache(): DnsCache {
  return new Map<string, string>();
}

export function resolveWithCache(
  cache: DnsCache,
  records: readonly DnsRecord[],
  name: string,
): { ip: string; fromCache: boolean } {
  const cached = cache.get(name);
  if (cached !== undefined) {
    return { ip: cached, fromCache: true };
  }
  // resolve throws before anything is stored when the name is unknown.
  const ip = resolve(records, name);
  cache.set(name, ip);
  return { ip, fromCache: false };
}
