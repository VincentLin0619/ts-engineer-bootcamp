import { describe, expect, test } from "bun:test";
import {
  beatDuration,
  defaultDuration,
  MAX_CAPTION,
  planBeat,
  positionAt,
  readingTime,
  resolveFrames,
  slotsOf,
  validateStory,
} from "./timeline.ts";
import type { StoryScene } from "./types.ts";

function scene(overrides: Partial<StoryScene> = {}): StoryScene {
  return {
    id: "test-scene",
    title: "測試",
    alt: "一個人和一台終端機。",
    actors: [
      { id: "you", kind: "person", x: 50, y: 200, text: { label: "你" } },
      {
        id: "term",
        kind: "terminal",
        x: 300,
        y: 200,
        w: 260,
        rows: 2,
        opacity: 0,
      },
    ],
    beats: [
      {
        caption: "終端機出現。",
        changes: [{ actor: "term", opacity: 1 }],
      },
      {
        caption: "打一行指令。",
        changes: [
          { actor: "term", text: { l1: "$ bun run a.ts" }, typing: true },
          { actor: "you", x: 80, at: "with" },
        ],
      },
    ],
    ...overrides,
  };
}

describe("slotsOf", () => {
  test("numbers rows from 1", () => {
    expect(
      slotsOf({ id: "t", kind: "terminal", x: 0, y: 0, w: 100, rows: 3 }),
    ).toEqual(["l1", "l2", "l3"]);
  });

  test("checklists have a tick and a text per row", () => {
    expect(
      slotsOf({ id: "c", kind: "checklist", x: 0, y: 0, w: 100, rows: 2 }),
    ).toEqual(["k1", "k2", "c1", "c2"]);
  });

  test("props without text have no slots", () => {
    expect(slotsOf({ id: "e", kind: "envelope", x: 0, y: 0 })).toEqual([]);
  });
});

describe("resolveFrames", () => {
  test("frame 0 is the start, then one frame per beat", () => {
    const frames = resolveFrames(scene());
    expect(frames).toHaveLength(3);
    expect(frames[0]?.get("term")?.opacity).toBe(0);
    expect(frames[1]?.get("term")?.opacity).toBe(1);
  });

  test("later beats keep what earlier beats changed", () => {
    const frames = resolveFrames(scene());
    const term = frames[2]?.get("term");
    expect(term?.opacity).toBe(1);
    expect(term?.text.l1).toEqual({ text: "$ bun run a.ts", tone: "none" });
    expect(term?.text.l2).toEqual({ text: "", tone: "none" });
    expect(frames[2]?.get("you")?.x).toBe(80);
  });

  test("initial text and coloured text", () => {
    const frames = resolveFrames(
      scene({
        beats: [
          {
            caption: "出錯。",
            changes: [
              {
                actor: "term",
                text: { l2: { text: "error TS2322", tone: "error" } },
              },
            ],
          },
          { caption: "結束。", changes: [{ actor: "you", tone: "dim" }] },
        ],
      }),
    );
    expect(frames[0]?.get("you")?.text.label?.text).toBe("你");
    expect(frames[1]?.get("term")?.text.l2).toEqual({
      text: "error TS2322",
      tone: "error",
    });
    expect(frames[2]?.get("you")?.tone).toBe("dim");
  });
});

describe("planBeat", () => {
  test("changes run one after another unless told otherwise", () => {
    const frames = resolveFrames(scene());
    const plan = planBeat(
      frames[0] ?? new Map(),
      scene().beats[1] ?? { caption: "", changes: [] },
    );
    const [typing, move] = plan.items;
    expect(typing?.start).toBe(0);
    // "with" starts together with the previous change.
    expect(move?.start).toBe(0);
    expect(move?.from.x).toBe(50);
    expect(move?.to.x).toBe(80);
    expect(plan.motion).toBe(
      Math.max(typing?.duration ?? 0, move?.duration ?? 0),
    );
  });

  test("sequential and absolute starts", () => {
    const frames = resolveFrames(scene());
    const plan = planBeat(frames[0] ?? new Map(), {
      caption: "x",
      changes: [
        { actor: "term", opacity: 1, dur: 300 },
        { actor: "you", x: 90, dur: 500 },
        { actor: "you", tone: "ok", at: 1000, dur: 100 },
      ],
    });
    expect(plan.items.map((item) => item.start)).toEqual([0, 300, 1000]);
    expect(plan.motion).toBe(1100);
    // The second change to "you" starts from where the first one ended.
    expect(plan.items[2]?.from.x).toBe(90);
  });

  test("a default start waits for everything listed before it", () => {
    const frames = resolveFrames(scene());
    const plan = planBeat(frames[0] ?? new Map(), {
      caption: "x",
      changes: [
        { actor: "term", opacity: 1, dur: 600 },
        { actor: "you", x: 90, dur: 100, at: "with" },
        { actor: "you", tone: "ok", dur: 100 },
      ],
    });
    // Not at 100, where the short change listed just before it ends.
    expect(plan.items.map((item) => item.start)).toEqual([0, 0, 600]);
  });
});

describe("timing", () => {
  test("default durations follow what changes", () => {
    expect(defaultDuration({ actor: "a", x: 1 })).toBe(700);
    expect(defaultDuration({ actor: "a", opacity: 1 })).toBe(280);
    expect(defaultDuration({ actor: "a", tone: "ok" })).toBe(160);
    expect(defaultDuration({ actor: "a", pulse: true })).toBe(480);
    expect(
      defaultDuration({ actor: "a", text: { l1: "abcdefghij" }, typing: true }),
    ).toBe(380);
  });

  test("reading time grows with the caption and is capped", () => {
    expect(readingTime("短")).toBe(1800);
    expect(readingTime("字".repeat(30))).toBe(900 + 30 * 65);
    expect(readingTime("字".repeat(200))).toBe(4600);
    expect(beatDuration({ items: [], motion: 1000 }, "短")).toBe(2800);
  });

  test("an arc lifts the middle of the path only", () => {
    const from = {
      x: 0,
      y: 100,
      scale: 1,
      opacity: 1,
      tone: "none" as const,
      text: {},
    };
    const to = { ...from, x: 200 };
    expect(positionAt(from, to, 0, 40)).toEqual({ x: 0, y: 100 });
    expect(positionAt(from, to, 0.5, 40)).toEqual({ x: 100, y: 60 });
    const end = positionAt(from, to, 1, 40);
    expect(end.x).toBe(200);
    expect(end.y).toBeCloseTo(100);
  });
});

describe("validateStory", () => {
  test("a good scene has no problems", () => {
    expect(validateStory(scene())).toEqual([]);
  });

  test("unknown actors and slots", () => {
    const problems = validateStory(
      scene({
        beats: [
          { caption: "a", changes: [{ actor: "ghost", opacity: 1 }] },
          { caption: "b", changes: [{ actor: "term", text: { l9: "x" } }] },
        ],
      }),
    );
    expect(problems).toContain("第 1 拍用到不存在的角色「ghost」");
    expect(problems).toContain(
      "第 2 拍：角色「term」（terminal）沒有文字欄位「l9」",
    );
  });

  test("captions stay short: one beat, one sentence", () => {
    const problems = validateStory(
      scene({
        beats: [
          {
            caption: "字".repeat(MAX_CAPTION + 1),
            changes: [{ actor: "term", opacity: 1 }],
          },
          { caption: "b", changes: [{ actor: "you", x: 60 }] },
        ],
      }),
    );
    expect(
      problems.some((problem) => problem.startsWith("第 1 拍的說明")),
    ).toBe(true);
  });

  test("actors must stay on the stage", () => {
    const problems = validateStory(
      scene({
        beats: [
          { caption: "a", changes: [{ actor: "you", x: 900 }] },
          { caption: "b", changes: [{ actor: "you", x: 60 }] },
        ],
      }),
    );
    expect(problems).toContain(
      "第 1 拍結束時角色「you」的中心 (900, 200) 在舞台外面",
    );
  });

  test("two changes to one actor may not overlap", () => {
    const problems = validateStory(
      scene({
        beats: [
          {
            caption: "a",
            changes: [
              { actor: "you", x: 60 },
              { actor: "you", y: 210, at: "with" },
            ],
          },
          { caption: "b", changes: [{ actor: "term", opacity: 1 }] },
        ],
      }),
    );
    expect(problems).toContain(
      "第 1 拍：角色「you」有兩個變化同時進行，請錯開時間",
    );
  });

  test("duplicate ids and a single beat", () => {
    const base = scene();
    const problems = validateStory({
      ...base,
      actors: [...base.actors, { id: "you", kind: "lens", x: 10, y: 10 }],
      beats: base.beats.slice(0, 1),
    });
    expect(problems).toContain("角色 id「you」重複");
    expect(problems).toContain("至少要有兩拍");
  });
});
