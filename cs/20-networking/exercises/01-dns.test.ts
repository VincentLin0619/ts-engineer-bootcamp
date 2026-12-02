import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { DnsRecord } from "./01-dns.ts";

const { createCache, resolve, resolveWithCache } = await loadExercise<
  typeof import("./01-dns.ts")
>(import.meta.dir, "01-dns");

const records: DnsRecord[] = [
  { name: "tea.example", type: "A", value: "203.0.113.10" },
  { name: "www.tea.example", type: "CNAME", value: "tea.example" },
  { name: "order.tea.example", type: "CNAME", value: "www.tea.example" },
  { name: "news.example", type: "A", value: "198.51.100.7" },
  { name: "news.example", type: "A", value: "198.51.100.8" },
  { name: "old.example", type: "CNAME", value: "gone.example" },
];

// A chain of `count` CNAME records: c0 -> c1 -> ... -> c<count>, and
// c<count> has an A record.
function cnameChain(count: number): DnsRecord[] {
  const chain: DnsRecord[] = [];
  for (let i = 0; i < count; i++) {
    chain.push({
      name: `c${i}.example`,
      type: "CNAME",
      value: `c${i + 1}.example`,
    });
  }
  chain.push({ name: `c${count}.example`, type: "A", value: "192.0.2.1" });
  return chain;
}

describe("練習 01：DNS 查詢與快取", () => {
  test("resolve 找到 A 記錄就回傳 IP", () => {
    expect(resolve(records, "tea.example")).toBe("203.0.113.10");
  });

  test("resolve 跟著 CNAME 走到 A 記錄", () => {
    expect(resolve(records, "www.tea.example")).toBe("203.0.113.10");
    expect(resolve(records, "order.tea.example")).toBe("203.0.113.10");
  });

  test("resolve 同一個名稱有好幾筆記錄時，用陣列裡的第一筆", () => {
    expect(resolve(records, "news.example")).toBe("198.51.100.7");
  });

  test("resolve 找不到記錄時丟出錯誤，寫出當時在查的名稱", () => {
    expect(() => resolve(records, "nothing.example")).toThrow(
      "找不到網域：nothing.example",
    );
    expect(() => resolve(records, "old.example")).toThrow(
      "找不到網域：gone.example",
    );
    expect(() => resolve([], "tea.example")).toThrow("找不到網域：tea.example");
  });

  test("resolve 最多跟著 5 筆 CNAME 走", () => {
    expect(resolve(cnameChain(5), "c0.example")).toBe("192.0.2.1");
    expect(() => resolve(cnameChain(6), "c0.example")).toThrow(
      "CNAME 跳轉超過 5 次：c0.example",
    );
  });

  test("resolve 遇到繞成圈的 CNAME 會停下來，丟出錯誤", () => {
    const loop: DnsRecord[] = [
      { name: "a.example", type: "CNAME", value: "b.example" },
      { name: "b.example", type: "CNAME", value: "a.example" },
    ];
    expect(() => resolve(loop, "a.example")).toThrow(
      "CNAME 跳轉超過 5 次：a.example",
    );
    expect(() => resolve(loop, "b.example")).toThrow(
      "CNAME 跳轉超過 5 次：b.example",
    );
  });

  test("createCache 回傳空的 Map，每次都是新的", () => {
    const first = createCache();
    expect(first).toBeInstanceOf(Map);
    expect(first.size).toBe(0);
    first.set("tea.example", "203.0.113.10");
    expect(createCache().size).toBe(0);
  });

  test("resolveWithCache 第一次去查記錄，第二次從快取拿", () => {
    const cache = createCache();
    expect(resolveWithCache(cache, records, "www.tea.example")).toEqual({
      ip: "203.0.113.10",
      fromCache: false,
    });
    expect(resolveWithCache(cache, records, "www.tea.example")).toEqual({
      ip: "203.0.113.10",
      fromCache: true,
    });
  });

  test("resolveWithCache 只把問的那個名稱存進快取", () => {
    const cache = createCache();
    resolveWithCache(cache, records, "order.tea.example");
    expect(cache.size).toBe(1);
    expect(cache.get("order.tea.example")).toBe("203.0.113.10");
    expect(cache.has("www.tea.example")).toBe(false);
    expect(resolveWithCache(cache, records, "tea.example").fromCache).toBe(
      false,
    );
  });

  test("resolveWithCache 快取裡有的名稱，完全不看 records", () => {
    const cache = createCache();
    resolveWithCache(cache, records, "tea.example");
    const moved: DnsRecord[] = [
      { name: "tea.example", type: "A", value: "203.0.113.99" },
    ];
    expect(resolveWithCache(cache, moved, "tea.example")).toEqual({
      ip: "203.0.113.10",
      fromCache: true,
    });
    expect(resolveWithCache(cache, [], "tea.example").ip).toBe("203.0.113.10");
  });

  test("resolveWithCache 查不到時讓錯誤丟出去，快取不存任何東西", () => {
    const cache = createCache();
    expect(resolveWithCache(cache, records, "tea.example").ip).toBe(
      "203.0.113.10",
    );
    expect(() => resolveWithCache(cache, records, "nothing.example")).toThrow(
      "找不到網域：nothing.example",
    );
    expect(cache.size).toBe(1);
    expect(cache.has("nothing.example")).toBe(false);
  });
});
