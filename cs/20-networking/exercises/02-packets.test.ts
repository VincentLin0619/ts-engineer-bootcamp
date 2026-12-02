import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Packet } from "./02-packets.ts";

const { missingSeqs, reassemble, splitIntoPackets } = await loadExercise<
  typeof import("./02-packets.ts")
>(import.meta.dir, "02-packets");

describe("練習 02：切成封包，再組回來", () => {
  test("splitIntoPackets 每 size 個字切一包，seq 從 0 開始", () => {
    expect(splitIntoPackets("你好世界！", 2)).toEqual([
      { seq: 0, data: "你好" },
      { seq: 1, data: "世界" },
      { seq: 2, data: "！" },
    ]);
    expect(splitIntoPackets("abcdef", 3)).toEqual([
      { seq: 0, data: "abc" },
      { seq: 1, data: "def" },
    ]);
    expect(splitIntoPackets("abc", 10)).toEqual([{ seq: 0, data: "abc" }]);
    expect(splitIntoPackets("abc", 1)).toEqual([
      { seq: 0, data: "a" },
      { seq: 1, data: "b" },
      { seq: 2, data: "c" },
    ]);
  });

  test("splitIntoPackets 空的訊息回傳空陣列", () => {
    expect(splitIntoPackets("", 3)).toEqual([]);
  });

  test("splitIntoPackets 的 size 小於 1 時丟出錯誤", () => {
    // A valid call first, so this test fails until the function works.
    expect(splitIntoPackets("ab", 1)).toHaveLength(2);
    expect(() => splitIntoPackets("abc", 0)).toThrow("每個封包至少要有 1 個字");
    expect(() => splitIntoPackets("abc", -2)).toThrow(
      "每個封包至少要有 1 個字",
    );
  });

  test("reassemble 照 seq 的順序組回訊息", () => {
    expect(
      reassemble([
        { seq: 2, data: "！" },
        { seq: 0, data: "你好" },
        { seq: 1, data: "世界" },
      ]),
    ).toBe("你好世界！");
    expect(reassemble([{ seq: 0, data: "abc" }])).toBe("abc");
    expect(reassemble([])).toBe("");
  });

  test("reassemble 收到兩次的封包只用一次", () => {
    expect(
      reassemble([
        { seq: 1, data: "世界" },
        { seq: 0, data: "你好" },
        { seq: 1, data: "世界" },
        { seq: 0, data: "你好" },
      ]),
    ).toBe("你好世界");
  });

  test("reassemble 中間少了封包時，丟出錯誤寫出最小的缺號", () => {
    // A valid call first, so this test fails until the function works.
    expect(reassemble([{ seq: 0, data: "a" }])).toBe("a");
    expect(() =>
      reassemble([
        { seq: 0, data: "你好" },
        { seq: 2, data: "！" },
      ]),
    ).toThrow("缺少第 1 號封包");
    expect(() =>
      reassemble([
        { seq: 3, data: "d" },
        { seq: 1, data: "b" },
      ]),
    ).toThrow("缺少第 0 號封包");
  });

  test("reassemble 不改動傳進來的陣列", () => {
    const packets: Packet[] = [
      { seq: 1, data: "b" },
      { seq: 0, data: "a" },
    ];
    expect(reassemble(packets)).toBe("ab");
    expect(packets).toEqual([
      { seq: 1, data: "b" },
      { seq: 0, data: "a" },
    ]);
  });

  test("missingSeqs 由小到大列出沒收到的 seq", () => {
    expect(
      missingSeqs(
        [
          { seq: 2, data: "c" },
          { seq: 0, data: "a" },
        ],
        5,
      ),
    ).toEqual([1, 3, 4]);
    expect(
      missingSeqs(
        [
          { seq: 4, data: "e" },
          { seq: 4, data: "e" },
          { seq: 1, data: "b" },
        ],
        5,
      ),
    ).toEqual([0, 2, 3]);
    expect(missingSeqs([], 3)).toEqual([0, 1, 2]);
  });

  test("missingSeqs 全部都收到時回傳空陣列", () => {
    expect(
      missingSeqs(
        [
          { seq: 1, data: "b" },
          { seq: 0, data: "a" },
        ],
        2,
      ),
    ).toEqual([]);
    expect(missingSeqs([], 0)).toEqual([]);
  });

  test("missingSeqs 不改動傳進來的陣列", () => {
    const packets: Packet[] = [
      { seq: 2, data: "c" },
      { seq: 0, data: "a" },
    ];
    expect(missingSeqs(packets, 3)).toEqual([1]);
    expect(packets).toEqual([
      { seq: 2, data: "c" },
      { seq: 0, data: "a" },
    ]);
  });

  test("切開、弄丟、打亂、重送之後，組回原本的訊息", () => {
    const message = "HTTP 就是一段文字，切成封包在網路上跑。";
    const sent = splitIntoPackets(message, 4);
    // Packets 1 and 3 get lost; the rest arrive out of order, one twice.
    const arrived: Packet[] = [];
    for (const packet of sent.toReversed()) {
      if (packet.seq !== 1 && packet.seq !== 3) {
        arrived.push(packet);
      }
    }
    const first = arrived[0];
    if (first !== undefined) {
      arrived.push(first);
    }
    const missing = missingSeqs(arrived, sent.length);
    expect(missing).toEqual([1, 3]);
    for (const seq of missing) {
      const again = sent[seq];
      if (again !== undefined) {
        arrived.push(again);
      }
    }
    expect(reassemble(arrived)).toBe(message);
  });
});
