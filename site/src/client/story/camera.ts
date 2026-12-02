// The close-up camera for story illustrations on narrow screens. A phone
// would shrink the whole stage until the words in it are too small to read,
// so the player shows a window of the stage instead, at a readable size, and
// moves it to whatever changes in each beat. These are the pure rules; the
// player measures the actors and animates the SVG viewBox.

/** A rectangle in stage units. */
export type Box = { x: number; y: number; w: number; h: number };

/** Below this drawing scale the player switches to the close-up camera. */
export const CLOSE_UP_BELOW = 0.9;
/** The drawing scale the close-up aims for: 13-unit text reads at ~12px. */
export const CLOSE_UP_SCALE = 0.95;
/** Width ÷ height of the stage box while the camera is on (styles.css). */
export const CLOSE_UP_ASPECT = 6 / 5;
/** Room kept around the actors in a shot, in stage units. */
export const SHOT_PADDING = 16;

/** The smallest box holding both, or the other one when one is missing. */
export function union(a: Box | undefined, b: Box | undefined): Box | undefined {
  if (!a) return b;
  if (!b) return a;
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    w: Math.max(a.x + a.w, b.x + b.w) - x,
    h: Math.max(a.y + a.h, b.y + b.h) - y,
  };
}

/** The whole stage, letterboxed to `aspect`. */
export function overview(
  stage: { width: number; height: number },
  aspect: number,
): Box {
  const w = Math.max(stage.width, stage.height * aspect);
  const h = w / aspect;
  return { x: (stage.width - w) / 2, y: (stage.height - h) / 2, w, h };
}

/**
 * The camera window for one shot: `focus` with some room around it, at
 * least `minWidth` wide (so the drawing is not shrunk below a readable
 * size), shaped `aspect`, and kept inside the stage where it fits. No focus,
 * or a focus as big as the stage, gives the overview.
 */
export function shot(
  focus: Box | undefined,
  stage: { width: number; height: number },
  minWidth: number,
  aspect: number,
  padding = SHOT_PADDING,
): Box {
  const whole = overview(stage, aspect);
  if (!focus) return whole;
  const w = Math.max(
    minWidth,
    focus.w + 2 * padding,
    (focus.h + 2 * padding) * aspect,
  );
  if (w >= whole.w) return whole;
  const h = w / aspect;
  const place = (centre: number, size: number, room: number): number => {
    if (size >= room) return (room - size) / 2;
    return Math.min(Math.max(centre - size / 2, 0), room - size);
  };
  return {
    x: place(focus.x + focus.w / 2, w, stage.width),
    y: place(focus.y + focus.h / 2, h, stage.height),
    w,
    h,
  };
}

/** The window `progress` (0–1) of the way from `from` to `to`. */
export function between(from: Box, to: Box, progress: number): Box {
  const mix = (a: number, b: number): number => a + (b - a) * progress;
  return {
    x: mix(from.x, to.x),
    y: mix(from.y, to.y),
    w: mix(from.w, to.w),
    h: mix(from.h, to.h),
  };
}
