import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { runWithLock } = await loadExercise<typeof import("./02-lock.ts")>(
  import.meta.dir,
  "02-lock",
);

describe("練習 02：加上鎖", () => {
  test("一個做完另一個才開始：count 是 2，沒有人等", () => {
    expect(runWithLock("AAAABBBB")).toEqual({ count: 2, waits: 0 });
    expect(runWithLock("BBBBAAAA")).toEqual({ count: 2, waits: 0 });
  });

  test("課文的例子：B 等了一次，最後 count 還是 2", () => {
    expect(runWithLock("ABAAABBBAB")).toEqual({ count: 2, waits: 1 });
  });

  test("鎖在別人手上就等待，每等一次 waits 加一", () => {
    expect(runWithLock("ABABABABBBB")).toEqual({ count: 2, waits: 3 });
    expect(runWithLock("BAAABBBAAAA")).toEqual({ count: 2, waits: 3 });
    expect(runWithLock("ABBBBBAAA")).toEqual({ count: 1, waits: 5 });
  });

  test("已經做完四步的執行緒再輪到：什麼都不做，也不算等待", () => {
    expect(runWithLock("AAAAAABBBB")).toEqual({ count: 2, waits: 0 });
    expect(runWithLock("AAAABBBBAB")).toEqual({ count: 2, waits: 0 });
  });

  test("排程用完就停，回傳當時的 count 和 waits", () => {
    expect(runWithLock("AAAB")).toEqual({ count: 1, waits: 1 });
    expect(runWithLock("ABAB")).toEqual({ count: 0, waits: 2 });
    expect(runWithLock("AABB")).toEqual({ count: 0, waits: 2 });
    expect(runWithLock("")).toEqual({ count: 0, waits: 0 });
  });
});
