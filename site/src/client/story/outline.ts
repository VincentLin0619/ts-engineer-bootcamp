// Approximate outlines of the story actors, worked out from the same sizes
// characters.ts draws with, so a scene can be checked without a browser:
// does each beat fit a phone close-up, does text fit its box, does every
// actor stay on the stage. The player itself measures the real drawing.

import type { Box } from "./camera.ts";
import type { ActorSpec, ActorState } from "./types.ts";

/** About how wide `text` is when set at `size` stage units. */
export function textWidth(text: string, size: number, mono: boolean): number {
  let width = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    // CJK, full-width punctuation and the like take a full square.
    if (code >= 0x2e80) width += size;
    else width += size * (mono ? 0.6 : 0.52);
  }
  return width;
}

function textOf(state: ActorState | undefined, slot: string): string {
  return state?.text[slot]?.text ?? "";
}

/** The outline of an actor around its own centre (before x/y/scale). */
export function outline(spec: ActorSpec, state?: ActorState): Box {
  const label = (below: number, half: number): Box => {
    const width = Math.max(
      half * 2,
      textWidth(textOf(state, "label"), 16, false),
    );
    return { x: -width / 2, y: 0, w: width, h: below };
  };
  switch (spec.kind) {
    case "person": {
      const around = label(72, 24);
      return { x: around.x, y: -41, w: around.w, h: 113 };
    }
    case "laptop": {
      const h = Math.round(spec.w * 0.62);
      return { x: -spec.w / 2 - 14, y: -h / 2, w: spec.w + 28, h: h + 36 };
    }
    case "terminal": {
      const h = 34 + spec.rows * 24 + 8;
      return { x: -spec.w / 2, y: -h / 2, w: spec.w, h };
    }
    case "file": {
      const h = 36 + spec.rows * 22 + 12;
      return { x: -spec.w / 2, y: -h / 2, w: spec.w, h };
    }
    case "card": {
      const h = 30 + spec.rows * 22 + (spec.blankAfter ? 12 : 0) + 12;
      return { x: -spec.w / 2, y: -h / 2, w: spec.w, h };
    }
    case "envelope":
      return { x: -26, y: -18, w: 52, h: 36 };
    case "server": {
      const h = spec.units * 32 + (spec.units - 1) * 6 + 16;
      return { x: -56, y: -h / 2, w: 112, h: h + 32 };
    }
    case "database":
      return { x: -40, y: -37, w: 80, h: 105 };
    case "checklist": {
      const h = 16 + spec.rows * 30 + 6;
      return { x: -spec.w / 2, y: -h / 2, w: spec.w, h };
    }
    case "bubble":
      return { x: -spec.w / 2, y: -20, w: spec.w, h: 52 };
    case "badge":
      return { x: -13, y: -13, w: 26, h: 26 };
    case "pill":
      return { x: -spec.w / 2, y: -13, w: spec.w, h: 26 };
    case "bar":
      return { x: -spec.w / 2, y: -spec.h / 2, w: spec.w, h: spec.h };
    case "lines": {
      const h = spec.widths.length * 6 + (spec.widths.length - 1) * 8;
      return { x: -spec.w / 2, y: -h / 2, w: spec.w, h };
    }
    case "squiggle":
      return { x: -spec.w / 2, y: -3, w: spec.w, h: 6 };
    case "lens":
      return { x: -16, y: -16, w: 40, h: 40 };
    case "wire":
    case "arrow": {
      const x = Math.min(0, spec.dx);
      const y = Math.min(0, spec.dy);
      const line = {
        x: x - 6,
        y: y - 6,
        w: Math.abs(spec.dx) + 12,
        h: Math.abs(spec.dy) + 12,
      };
      const text = spec.kind === "arrow" ? textOf(state, "t") : "";
      if (spec.kind !== "arrow" || text === "") return line;
      // The label, placed by the same rule as characters.ts draws it.
      const level = Math.abs(spec.dx) >= Math.abs(spec.dy);
      const side = spec.side ?? (level ? "above" : "left");
      const width = textWidth(text, 13, false);
      const cx =
        spec.dx / 2 + (side === "left" ? -12 : side === "right" ? 12 : 0);
      const cy =
        spec.dy / 2 +
        (side === "above" ? -12 : side === "below" ? 12 : 0) +
        4.5;
      const left =
        side === "left" ? cx - width : side === "right" ? cx : cx - width / 2;
      const label = { x: left, y: cy - 11, w: width, h: 15 };
      const minX = Math.min(line.x, label.x);
      const minY = Math.min(line.y, label.y);
      return {
        x: minX,
        y: minY,
        w: Math.max(line.x + line.w, label.x + label.w) - minX,
        h: Math.max(line.y + line.h, label.y + label.h) - minY,
      };
    }
    case "box":
      return { x: -spec.w / 2, y: -24, w: spec.w, h: 48 };
    case "cell": {
      const w = spec.w ?? 46;
      const index = textOf(state, "i") === "" ? 0 : 22;
      return { x: -w / 2, y: -23, w, h: 46 + index };
    }
    case "node": {
      const r = spec.r ?? 24;
      return { x: -r, y: -r, w: r * 2, h: r * 2 };
    }
    case "label": {
      const size = spec.size ?? 15;
      const width = textWidth(textOf(state, "t"), size, spec.mono ?? false);
      const anchor = spec.anchor ?? "middle";
      const x = anchor === "start" ? 0 : anchor === "end" ? -width : -width / 2;
      return { x, y: -size * 0.8, w: width, h: size * 1.2 };
    }
  }
}

/** The outline placed on the stage at `state`. */
export function placed(spec: ActorSpec, state: ActorState): Box {
  const box = outline(spec, state);
  return {
    x: state.x + box.x * state.scale,
    y: state.y + box.y * state.scale,
    w: box.w * state.scale,
    h: box.h * state.scale,
  };
}

/**
 * Text slots and the room they have, in stage units: [slot, size, mono,
 * room]. Slots not listed have no box to overflow.
 */
export function textRooms(
  spec: ActorSpec,
): [string, number, boolean, number][] {
  const rows = (prefix: string, count: number, size: number, room: number) =>
    Array.from(
      { length: count },
      (_, index): [string, number, boolean, number] => [
        `${prefix}${index + 1}`,
        size,
        true,
        room,
      ],
    );
  switch (spec.kind) {
    case "terminal":
      return rows("l", spec.rows, 14, spec.w - 26);
    case "file":
      return [
        ["name", 13, true, spec.w - 76],
        ...rows("l", spec.rows, 13, spec.w - 22),
      ];
    case "card":
      return [
        ["tag", 13, false, spec.w - 26],
        ...rows("r", spec.rows, 13, spec.w - 26),
      ];
    case "checklist":
      return Array.from(
        { length: spec.rows },
        (_, index): [string, number, boolean, number] => [
          `c${index + 1}`,
          14,
          false,
          spec.w - 52,
        ],
      );
    case "server":
      return rows("u", spec.units, 13.5, 112 - 42).map(
        ([slot, size, , room]) => [slot, size, false, room],
      );
    case "bubble":
      return [["t", 16, false, spec.w - 14]];
    case "pill":
      return [["t", 13, true, spec.w - 10]];
    case "box":
      return [["t", 15, false, spec.w - 58]];
    case "cell":
      return [["v", 15, true, (spec.w ?? 46) - 8]];
    case "node":
      return [["t", 14, true, (spec.r ?? 24) * 2 - 6]];
    default:
      return [];
  }
}
