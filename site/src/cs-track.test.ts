import { describe, expect, test } from "bun:test";
import {
  type CsLessonInfo,
  csLessonsForDay,
  csNextStep,
  formatCsWhen,
  parseCsHeading,
  parseCsLead,
} from "./cs-track.ts";

describe("parseCsHeading", () => {
  test("reads the lesson number and title", () => {
    expect(parseCsHeading("# CS 02 — 數字與文字在電腦裡\n\n> lead")).toEqual({
      number: 2,
      title: "數字與文字在電腦裡",
    });
  });

  test("returns undefined when the first heading is not a CS lesson", () => {
    expect(parseCsHeading("# 電腦科學副線\n")).toBeUndefined();
  });
});

describe("parseCsLead", () => {
  test("reads a week-0 lesson that comes before a day", () => {
    expect(parseCsLead("電腦科學第 0 週｜Day 01 之前｜約 40 分鐘")).toEqual({
      chapter: "電腦科學第 0 週",
      when: { kind: "before", day: 1 },
      minutes: 40,
    });
  });

  test("reads a side-track lesson that comes after a day", () => {
    expect(parseCsLead("電腦科學副線｜建議在 Day 04 之後｜約 45 分鐘")).toEqual(
      {
        chapter: "電腦科學副線",
        when: { kind: "after", day: 4 },
        minutes: 45,
      },
    );
  });

  test("leaves timing empty when the lead has no day or minutes", () => {
    expect(parseCsLead("電腦科學副線")).toEqual({
      chapter: "電腦科學副線",
      when: undefined,
      minutes: undefined,
    });
  });

  test("handles a lesson without a lead line", () => {
    expect(parseCsLead(undefined)).toEqual({
      chapter: "",
      when: undefined,
      minutes: undefined,
    });
  });
});

function lesson(number: number, when: CsLessonInfo["when"]): CsLessonInfo {
  const label = String(number).padStart(2, "0");
  return {
    folder: `cs/${label}-x`,
    slug: `${label}-x`,
    code: `CS ${label}`,
    number,
    title: `第 ${number} 課`,
    lead: undefined,
    chapter: "",
    when,
    minutes: undefined,
  };
}

describe("csLessonsForDay", () => {
  const lessons = [
    lesson(7, { kind: "after", day: 4 }),
    lesson(1, { kind: "before", day: 1 }),
    lesson(0, { kind: "before", day: 1 }),
    lesson(9, undefined),
  ];

  test("lists the lessons to read before a day, in lesson order", () => {
    const result = csLessonsForDay(lessons, 1);
    expect(result.before.map((item) => item.number)).toEqual([0, 1]);
    expect(result.after).toEqual([]);
  });

  test("lists the lessons to read after a day", () => {
    const result = csLessonsForDay(lessons, 4);
    expect(result.before).toEqual([]);
    expect(result.after.map((item) => item.number)).toEqual([7]);
  });

  test("returns empty lists when there are no lessons", () => {
    expect(csLessonsForDay([], 1)).toEqual({ before: [], after: [] });
  });
});

describe("formatCsWhen", () => {
  test("formats before, after and missing timing", () => {
    expect(formatCsWhen({ kind: "before", day: 1 })).toBe("Day 01 之前");
    expect(formatCsWhen({ kind: "after", day: 12 })).toBe("Day 12 之後");
    expect(formatCsWhen(undefined)).toBe("");
  });
});

describe("csNextStep", () => {
  const lessons = [
    lesson(5, { kind: "before", day: 1 }),
    lesson(6, { kind: "before", day: 1 }),
    lesson(7, { kind: "after", day: 4 }),
    lesson(8, { kind: "after", day: 4 }),
    lesson(9, { kind: "after", day: 4 }),
    lesson(10, { kind: "after", day: 5 }),
  ];
  const at = (number: number): CsLessonInfo => {
    const found = lessons.find((item) => item.number === number);
    if (!found) throw new Error(`no lesson ${number}`);
    return found;
  };

  test("goes to the next lesson read at the same time", () => {
    expect(csNextStep(lessons, at(5))).toEqual({
      kind: "lesson",
      lesson: at(6),
    });
    expect(csNextStep(lessons, at(7))).toEqual({
      kind: "lesson",
      lesson: at(8),
    });
  });

  test("the last lesson before a day leads to that day", () => {
    expect(csNextStep(lessons, at(6))).toEqual({ kind: "day", day: 1 });
  });

  test("the last lesson after a day leads to the following day", () => {
    expect(csNextStep(lessons, at(9))).toEqual({ kind: "day", day: 5 });
    expect(csNextStep(lessons, at(10))).toEqual({ kind: "day", day: 6 });
  });

  test("a lesson without timing goes to the next lesson, if any", () => {
    const loose = [lesson(1, undefined), lesson(2, undefined)];
    expect(csNextStep(loose, lesson(1, undefined))).toEqual({
      kind: "lesson",
      lesson: lesson(2, undefined),
    });
    expect(csNextStep(loose, lesson(2, undefined))).toBeUndefined();
  });
});
