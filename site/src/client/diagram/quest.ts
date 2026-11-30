// The rules of a diagram's 闖關 mode, kept apart from the DOM so they can be
// tested: the learner is asked where each step goes and picks a box.

/** What a quest needs to know about one step; `T` is a box on the diagram. */
export type QuestStep<T> = {
  /** The box the step leaves from. */
  origin?: T;
  /** The question to ask. A step without one is shown without asking. */
  ask?: string;
  /** The box the learner should pick. */
  target?: T;
};

export type Verdict = "correct" | "sibling" | "wrong";

/** The question for one line of a flowchart. */
export function flowQuestion(from: string, label: string): string {
  return label
    ? `從「${from}」走「${label}」這條路，會到哪裡？`
    : `「${from}」的下一步是哪裡？`;
}

/** The question for one message of a sequence diagram. */
export function messageQuestion(from: string, words: string): string {
  return words
    ? `「${from}」送出「${words}」，誰會收到？`
    : `「${from}」接著送出訊息，誰會收到？`;
}

/**
 * Judges a pick. When one box has several ways out that are asked with the
 * same words, the learner cannot know which one comes first, so picking the
 * end of a later one ("sibling") counts as right too.
 */
export function judgePick<T>(
  picked: T,
  current: QuestStep<T>,
  later: readonly QuestStep<T>[],
): Verdict {
  if (picked === current.target) return "correct";
  const twin = later.some(
    (step) =>
      step.target === picked &&
      step.origin === current.origin &&
      step.ask === current.ask,
  );
  return twin ? "sibling" : "wrong";
}

/** Stars for a finished round: 3 for a clean run, 2 for at least half. */
export function starsFor(firstTry: number, total: number): 1 | 2 | 3 {
  if (total > 0 && firstTry === total) return 3;
  if (total > 0 && firstTry * 2 >= total) return 2;
  return 1;
}
