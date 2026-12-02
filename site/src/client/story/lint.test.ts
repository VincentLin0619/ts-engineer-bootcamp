import { describe, expect, test } from "bun:test";
import { storyWarnings } from "./lint.ts";
import type { StoryScene } from "./types.ts";

function scene(overrides: Partial<StoryScene>): StoryScene {
  return {
    id: "lint-test",
    title: "測試",
    alt: "測試用的插畫。",
    actors: [],
    beats: [],
    ...overrides,
  };
}

describe("storyWarnings", () => {
  test("a beat spread across the whole stage is too wide for a phone", () => {
    const warnings = storyWarnings(
      scene({
        actors: [
          { id: "a", kind: "pill", x: 40, y: 150, w: 60, text: { t: "A" } },
          { id: "b", kind: "pill", x: 440, y: 150, w: 60, text: { t: "B" } },
        ],
        beats: [
          {
            caption: "兩個都亮。",
            changes: [
              { actor: "a", tone: "active" },
              { actor: "b", tone: "active" },
            ],
          },
          { caption: "只看左邊。", changes: [{ actor: "a", tone: "ok" }] },
        ],
      }),
    );
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("第 1 拍");
  });

  test("focus narrows the shot", () => {
    const warnings = storyWarnings(
      scene({
        actors: [
          { id: "a", kind: "pill", x: 40, y: 150, w: 60, text: { t: "A" } },
          { id: "b", kind: "pill", x: 440, y: 150, w: 60, text: { t: "B" } },
        ],
        beats: [
          {
            caption: "兩個都亮，看右邊。",
            focus: ["b"],
            changes: [
              { actor: "a", tone: "active" },
              { actor: "b", tone: "active" },
            ],
          },
          { caption: "只看左邊。", changes: [{ actor: "a", tone: "ok" }] },
        ],
      }),
    );
    expect(warnings).toEqual([]);
  });

  test("text wider than its box and actors off the stage are reported", () => {
    const warnings = storyWarnings(
      scene({
        actors: [
          {
            id: "p",
            kind: "pill",
            x: 100,
            y: 150,
            w: 40,
            text: { t: "a long label" },
          },
          { id: "c", kind: "cell", x: 470, y: 150, text: { v: "1" } },
        ],
        beats: [
          { caption: "一。", changes: [{ actor: "p", tone: "active" }] },
          { caption: "二。", changes: [{ actor: "p", tone: "ok" }] },
        ],
      }),
    );
    expect(warnings.some((line) => line.includes("「p」的「t」"))).toBe(true);
    expect(warnings.some((line) => line.includes("「c」超出舞台"))).toBe(true);
  });
});
