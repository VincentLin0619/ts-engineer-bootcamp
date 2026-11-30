import { describe, expect, test } from "bun:test";
import {
  flowQuestion,
  judgePick,
  messageQuestion,
  type QuestStep,
  starsFor,
} from "./quest.ts";

describe("flowQuestion", () => {
  test("names the labelled way out of a box", () => {
    expect(flowQuestion("用哪個指令？", "bun run")).toBe(
      "從「用哪個指令？」走「bun run」這條路，會到哪裡？",
    );
  });

  test("asks for the next box when the line has no label", () => {
    expect(flowQuestion("hello.ts", "")).toBe("「hello.ts」的下一步是哪裡？");
  });
});

describe("messageQuestion", () => {
  test("asks who receives a message", () => {
    expect(messageQuestion("client", "GET /todos")).toBe(
      "「client」送出「GET /todos」，誰會收到？",
    );
  });

  test("still asks when the message has no text", () => {
    expect(messageQuestion("client", "")).toBe(
      "「client」接著送出訊息，誰會收到？",
    );
  });
});

describe("judgePick", () => {
  const step = (
    origin: string,
    ask: string,
    target: string,
  ): QuestStep<string> => ({
    origin,
    ask,
    target,
  });
  const current = step("A", "「A」的下一步是哪裡？", "B");

  test("the step's own target is correct", () => {
    expect(judgePick("B", current, [])).toBe("correct");
  });

  test("another box is wrong", () => {
    expect(judgePick("C", current, [])).toBe("wrong");
  });

  test("a later way out of the same box, asked the same way, also counts", () => {
    const later = [step("A", "「A」的下一步是哪裡？", "C")];
    expect(judgePick("C", current, later)).toBe("sibling");
  });

  test("a later step that asks something else does not count", () => {
    const later = [step("B", "「B」的下一步是哪裡？", "C")];
    expect(judgePick("C", current, later)).toBe("wrong");
  });
});

describe("starsFor", () => {
  test("three stars for every answer right the first time", () => {
    expect(starsFor(6, 6)).toBe(3);
  });

  test("two stars for at least half", () => {
    expect(starsFor(3, 6)).toBe(2);
    expect(starsFor(5, 6)).toBe(2);
  });

  test("one star below half, and for a round without questions", () => {
    expect(starsFor(2, 6)).toBe(1);
    expect(starsFor(0, 0)).toBe(1);
  });
});
