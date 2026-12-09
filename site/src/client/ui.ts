// Small UI helpers shared by the code player, the diagram animator and
// the story player. The buttons are glass controls (see glass/api.ts).

import {
  type GlassControl,
  type GlassGroup,
  type GlassTabs,
  type GroupItemSpec,
  glass,
} from "#glass";

export const SPEEDS = [0.5, 1, 1.5, 2] as const;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * A player's transport: icon buttons in one body of glass. Each item is
 * driven like a button (`disabled`, `setIcon`, click listeners).
 */
export function transport<K extends string>(
  items: Record<K, GroupItemSpec>,
): GlassGroup<K> {
  return glass.group(items, "播放控制");
}

/** Swaps a control's icon and its accessible name together. */
export function setIcon(
  control: GlassControl,
  icon: GroupItemSpec["icon"],
  label: string,
): void {
  control.setIcon(icon, label);
}

/** The playback speed, as glass tabs (0.5× to 2×). */
export function speedTabs(
  onChange: (speed: number) => void,
): GlassTabs<string> {
  return glass.tabs({
    ariaLabel: "播放速度",
    options: SPEEDS.map((value) => ({
      value: String(value),
      label: `${value}×`,
    })),
    value: "1",
    onChange: (value) => onChange(Number(value)),
  });
}

let measuring = false;

/**
 * Runs `work` with every animation skipped. Layout measurements use it to
 * draw other steps for a moment without anything moving on screen.
 */
export function withoutMotion<T>(work: () => T): T {
  const before = measuring;
  measuring = true;
  try {
    return work();
  } finally {
    measuring = before;
  }
}

export const reducedMotion = (): boolean =>
  measuring || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The site's single motion language: three durations and two curves.
 * Motion only explains what just changed; nothing glows, flashes or bounces.
 * The same values exist as CSS variables in styles.css.
 */
export const MOTION = {
  fast: 160,
  base: 280,
  slow: 480,
  /** Things arriving: quick start, gentle stop. */
  enter: "cubic-bezier(0.2, 0.7, 0.2, 1)",
  /** Things moving from one place to another. */
  move: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

/** Reads a colour token such as `--iris` from the current theme. */
export function themeColor(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}
