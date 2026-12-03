// Pure rules for story illustrations: the state of every actor after each
// beat, when each change in a beat starts, how long a beat stays on screen,
// and the checks a scene must pass. No DOM access, so it is unit-tested.

import type {
  ActorSpec,
  ActorState,
  Beat,
  Change,
  StoryScene,
  TextValue,
  Tone,
} from "./types.ts";

export const STAGE = { width: 480, height: 300 } as const;

/** Captions longer than this wrap to a third line on a phone. */
export const MAX_CAPTION = 60;

/** Every actor's state, by actor id. */
export type Frame = Map<string, ActorState>;

const TONES: readonly Tone[] = ["none", "active", "ok", "error", "dim"];
const ID = /^[a-z0-9-]+$/;

function numbered(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => `${prefix}${index + 1}`);
}

/** The text slots an actor has. Changes may only write to these. */
export function slotsOf(spec: ActorSpec): string[] {
  switch (spec.kind) {
    case "person":
    case "laptop":
    case "database":
      return ["label"];
    case "terminal":
      return numbered("l", spec.rows);
    case "file":
      return ["name", "badge", ...numbered("l", spec.rows)];
    case "card":
      return ["tag", ...numbered("r", spec.rows)];
    case "server":
      return ["label", ...numbered("u", spec.units)];
    case "checklist":
      return [...numbered("k", spec.rows), ...numbered("c", spec.rows)];
    case "bubble":
    case "pill":
    case "box":
    case "label":
    case "node":
    case "arrow":
      return ["t"];
    case "cell":
      return ["v", "i"];
    case "envelope":
    case "badge":
    case "bar":
    case "lines":
    case "squiggle":
    case "lens":
    case "wire":
      return [];
  }
}

function toText(value: TextValue): { text: string; tone: Tone } {
  return typeof value === "string" ? { text: value, tone: "none" } : value;
}

function initialState(spec: ActorSpec): ActorState {
  const text: ActorState["text"] = {};
  for (const slot of slotsOf(spec)) text[slot] = { text: "", tone: "none" };
  for (const [slot, value] of Object.entries(spec.text ?? {})) {
    text[slot] = toText(value);
  }
  return {
    x: spec.x,
    y: spec.y,
    scale: spec.scale ?? 1,
    opacity: spec.opacity ?? 1,
    tone: spec.tone ?? "none",
    text,
  };
}

/** The actor's state once `change` has finished. */
export function applyChange(state: ActorState, change: Change): ActorState {
  const text = { ...state.text };
  for (const [slot, value] of Object.entries(change.text ?? {})) {
    text[slot] = toText(value);
  }
  return {
    x: change.x ?? state.x,
    y: change.y ?? state.y,
    scale: change.scale ?? state.scale,
    opacity: change.opacity ?? state.opacity,
    tone: change.tone ?? state.tone,
    text,
  };
}

/**
 * The whole stage before the first beat and after every beat:
 * `frames[0]` is the starting picture, `frames[i + 1]` is the end of beat i.
 */
export function resolveFrames(scene: StoryScene): Frame[] {
  let frame: Frame = new Map(
    scene.actors.map((spec) => [spec.id, initialState(spec)]),
  );
  const frames = [frame];
  for (const beat of scene.beats) {
    frame = new Map(frame);
    for (const change of beat.changes) {
      const state = frame.get(change.actor);
      if (state) frame.set(change.actor, applyChange(state, change));
    }
    frames.push(frame);
  }
  return frames;
}

/** How long a change takes when the scene does not say. */
export function defaultDuration(change: Change): number {
  if (change.x !== undefined || change.y !== undefined) return 700;
  if (change.typing) {
    const longest = Math.max(
      0,
      ...Object.values(change.text ?? {}).map(
        (value) => toText(value).text.length,
      ),
    );
    return Math.min(1400, Math.max(280, longest * 38));
  }
  if (change.pulse || change.scale !== undefined) return 480;
  if (change.opacity !== undefined) return 280;
  return 160;
}

export type Planned = {
  change: Change;
  /** The actor's state when the change starts. */
  from: ActorState;
  /** The actor's state when the change ends. */
  to: ActorState;
  start: number;
  duration: number;
};

export type BeatPlan = { items: Planned[]; motion: number };

/**
 * When each change of a beat starts and what it changes, starting from
 * `before` (the frame at the end of the previous beat).
 */
export function planBeat(before: Frame, beat: Beat): BeatPlan {
  const current = new Map(before);
  const items: Planned[] = [];
  let previousStart = 0;
  let lastEnd = 0;
  for (const change of beat.changes) {
    const from = current.get(change.actor);
    if (!from) continue;
    const duration = change.dur ?? defaultDuration(change);
    const start =
      change.at === "with"
        ? previousStart
        : typeof change.at === "number"
          ? change.at
          : lastEnd;
    const to = applyChange(from, change);
    current.set(change.actor, to);
    items.push({ change, from, to, start, duration });
    previousStart = start;
    lastEnd = Math.max(lastEnd, start + duration);
  }
  const motion = Math.max(
    0,
    ...items.map((item) => item.start + item.duration),
  );
  return { items, motion };
}

/** Time to read a caption, in ms: longer sentences stay longer. */
export function readingTime(caption: string): number {
  return Math.min(4600, Math.max(1800, 900 + caption.length * 65));
}

/** How long a beat stays on screen while the scene plays by itself. */
export function beatDuration(plan: BeatPlan, caption: string): number {
  return plan.motion + readingTime(caption);
}

/**
 * Where a moving actor is at `progress` (0–1, already eased). An `arc`
 * lifts the middle of the path, like something thrown from one place to
 * another.
 */
export function positionAt(
  from: ActorState,
  to: ActorState,
  progress: number,
  arc = 0,
): { x: number; y: number } {
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress - arc * Math.sin(Math.PI * progress),
  };
}

/** Problems with a scene, in Traditional Chinese. Empty when it is fine. */
export function validateStory(scene: StoryScene): string[] {
  const problems: string[] = [];
  const width = scene.width ?? STAGE.width;
  const height = scene.height ?? STAGE.height;
  if (!ID.test(scene.id))
    problems.push(`id「${scene.id}」只能用小寫英文、數字、連字號`);
  if (scene.title.trim() === "") problems.push("缺少 title");
  if (scene.alt.trim() === "")
    problems.push("缺少 alt（給看不到圖的人的說明）");
  if (scene.beats.length < 2) problems.push("至少要有兩拍");

  const specs = new Map<string, ActorSpec>();
  for (const spec of scene.actors) {
    if (!ID.test(spec.id))
      problems.push(`角色 id「${spec.id}」只能用小寫英文、數字、連字號`);
    if (specs.has(spec.id)) problems.push(`角色 id「${spec.id}」重複`);
    specs.set(spec.id, spec);
    for (const slot of Object.keys(spec.text ?? {})) {
      if (!slotsOf(spec).includes(slot)) {
        problems.push(
          `角色「${spec.id}」（${spec.kind}）沒有文字欄位「${slot}」`,
        );
      }
    }
  }

  scene.beats.forEach((beat, index) => {
    const where = `第 ${index + 1} 拍`;
    if (beat.caption.trim() === "") problems.push(`${where}缺少說明文字`);
    if (beat.caption.length > MAX_CAPTION) {
      problems.push(
        `${where}的說明有 ${beat.caption.length} 個字，最多 ${MAX_CAPTION} 個：一拍只講一件事`,
      );
    }
    if (beat.changes.length === 0) problems.push(`${where}畫面上沒有任何變化`);
    for (const id of beat.focus ?? []) {
      if (!specs.has(id))
        problems.push(`${where}的 focus 用到不存在的角色「${id}」`);
    }
    for (const change of beat.changes) {
      const spec = specs.get(change.actor);
      if (!spec) {
        problems.push(`${where}用到不存在的角色「${change.actor}」`);
        continue;
      }
      for (const slot of Object.keys(change.text ?? {})) {
        if (!slotsOf(spec).includes(slot)) {
          problems.push(
            `${where}：角色「${change.actor}」（${spec.kind}）沒有文字欄位「${slot}」`,
          );
        }
      }
      if (change.tone !== undefined && !TONES.includes(change.tone)) {
        problems.push(`${where}：不認得的 tone「${change.tone}」`);
      }
    }
  });

  const frames = resolveFrames(scene);
  // Two changes to one actor at the same time would fight over its place.
  scene.beats.forEach((beat, index) => {
    const before = frames[index];
    if (!before) return;
    const plan = planBeat(before, beat);
    plan.items.forEach((item, at) => {
      for (const other of plan.items.slice(at + 1)) {
        if (other.change.actor !== item.change.actor) continue;
        const overlaps =
          other.start < item.start + item.duration &&
          item.start < other.start + other.duration;
        if (overlaps) {
          problems.push(
            `第 ${index + 1} 拍：角色「${item.change.actor}」有兩個變化同時進行，請錯開時間`,
          );
        }
      }
    });
  });

  frames.forEach((frame, index) => {
    for (const [id, state] of frame) {
      const outside =
        state.x < 0 || state.x > width || state.y < 0 || state.y > height;
      if (outside) {
        const when = index === 0 ? "一開始" : `第 ${index} 拍結束時`;
        problems.push(
          `${when}角色「${id}」的中心 (${state.x}, ${state.y}) 在舞台外面`,
        );
      }
    }
  });
  return problems;
}
