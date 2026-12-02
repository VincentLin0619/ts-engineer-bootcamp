// Reads the computer science track's lesson metadata from cs/NN-slug/README.md.
//
//   # CS 00 — 電腦從哪裡來
//
//   > 電腦科學第 0 週｜Day 01 之前｜約 40 分鐘
//
// The lead line says which chapter a lesson belongs to, when to read it
// relative to the TypeScript lessons, and how long it takes. See
// docs/cs-authoring-guide.md.

/** When to read a lesson: before or after a TypeScript day. */
export type CsWhen = { kind: "before" | "after"; day: number };

export type CsLessonInfo = {
  /** Repository path, for example `cs/00-where-computers-come-from`. */
  folder: string;
  /** Folder name, used in the page URL. */
  slug: string;
  /** Display code, for example `CS 00`. */
  code: string;
  number: number;
  title: string;
  lead: string | undefined;
  chapter: string;
  when: CsWhen | undefined;
  minutes: number | undefined;
};

export function parseCsHeading(
  source: string,
): { number: number; title: string } | undefined {
  const match = /^# CS (\d+) — (.+)$/m.exec(source);
  if (!match?.[1] || !match[2]) return undefined;
  return { number: Number(match[1]), title: match[2].trim() };
}

export function parseCsLead(lead: string | undefined): {
  chapter: string;
  when: CsWhen | undefined;
  minutes: number | undefined;
} {
  const text = lead ?? "";
  const chapter = text.split("｜")[0]?.trim() ?? "";
  const day = /Day (\d+) (之前|之後)/.exec(text);
  const when: CsWhen | undefined =
    day?.[1] && day[2]
      ? { kind: day[2] === "之前" ? "before" : "after", day: Number(day[1]) }
      : undefined;
  const minutes = /約 (\d+) 分鐘/.exec(text)?.[1];
  return {
    chapter,
    when,
    minutes: minutes ? Number(minutes) : undefined,
  };
}

/** Lessons to read before and after one TypeScript day, in lesson order. */
export function csLessonsForDay(
  lessons: CsLessonInfo[],
  day: number,
): { before: CsLessonInfo[]; after: CsLessonInfo[] } {
  const sorted = [...lessons].sort((a, b) => a.number - b.number);
  const at = (kind: CsWhen["kind"]): CsLessonInfo[] =>
    sorted.filter((item) => item.when?.kind === kind && item.when.day === day);
  return { before: at("before"), after: at("after") };
}

export function formatCsWhen(when: CsWhen | undefined): string {
  if (!when) return "";
  const day = String(when.day).padStart(2, "0");
  return `Day ${day} ${when.kind === "before" ? "之前" : "之後"}`;
}
