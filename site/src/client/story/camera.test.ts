import { describe, expect, test } from "bun:test";
import { between, overview, shot, union } from "./camera.ts";

const STAGE = { width: 480, height: 300 };
const ASPECT = 6 / 5;

describe("union", () => {
  test("covers both boxes", () => {
    expect(
      union({ x: 10, y: 20, w: 30, h: 40 }, { x: 100, y: 0, w: 10, h: 10 }),
    ).toEqual({ x: 10, y: 0, w: 100, h: 60 });
  });

  test("a missing box gives the other one", () => {
    const box = { x: 1, y: 2, w: 3, h: 4 };
    expect(union(undefined, box)).toEqual(box);
    expect(union(box, undefined)).toEqual(box);
    expect(union(undefined, undefined)).toBeUndefined();
  });
});

describe("overview", () => {
  test("shows the whole stage, with room above and below for a taller shape", () => {
    expect(overview(STAGE, ASPECT)).toEqual({ x: 0, y: -50, w: 480, h: 400 });
  });

  test("a wider shape adds room at the sides instead", () => {
    expect(overview(STAGE, 2)).toEqual({ x: -60, y: 0, w: 600, h: 300 });
  });
});

describe("shot", () => {
  test("no focus is the overview", () => {
    expect(shot(undefined, STAGE, 340, ASPECT)).toEqual(
      overview(STAGE, ASPECT),
    );
  });

  test("a small focus gets the minimum width, centred on it", () => {
    const box = shot({ x: 200, y: 100, w: 60, h: 40 }, STAGE, 300, ASPECT, 10);
    expect(box.w).toBe(300);
    expect(box.h).toBe(250);
    expect(box.x + box.w / 2).toBe(230);
    expect(box.y).toBe(0);
  });

  test("stays inside the stage near an edge", () => {
    const left = shot({ x: 0, y: 200, w: 40, h: 60 }, STAGE, 300, ASPECT, 10);
    expect(left.x).toBe(0);
    expect(left.y).toBe(50);
    const right = shot({ x: 440, y: 10, w: 40, h: 40 }, STAGE, 300, ASPECT, 10);
    expect(right.x).toBe(180);
    expect(right.y).toBe(0);
  });

  test("a wide focus widens the shot to fit it with padding", () => {
    const box = shot({ x: 100, y: 100, w: 300, h: 50 }, STAGE, 300, ASPECT, 10);
    expect(box.w).toBe(320);
    expect(box.x).toBe(90);
  });

  test("a tall focus widens the shot so its height fits", () => {
    const box = shot({ x: 200, y: 20, w: 50, h: 270 }, STAGE, 300, ASPECT, 10);
    expect(box.h).toBe(290);
    expect(box.w).toBeCloseTo(348);
  });

  test("a focus as big as the stage gives the overview", () => {
    expect(shot({ x: 0, y: 0, w: 480, h: 300 }, STAGE, 300, ASPECT)).toEqual(
      overview(STAGE, ASPECT),
    );
  });
});

describe("between", () => {
  test("moves part of the way", () => {
    expect(
      between(
        { x: 0, y: 0, w: 100, h: 80 },
        { x: 100, y: 50, w: 200, h: 160 },
        0.5,
      ),
    ).toEqual({ x: 50, y: 25, w: 150, h: 120 });
  });
});
