// The character library for story illustrations: every person, device and
// prop a scene can place, drawn as inline SVG in the site's line style
// (round 2-unit strokes, a 14% tint fill, the diagram cards' icons). Each
// builder draws around its own centre, so a scene's `x`/`y` put the middle
// of the actor there and scaling stays centred. Colours are CSS classes
// (styles.css, "story illustrations"), so the drawings follow the theme.

import { ICON_CATEGORY, ICON_MARKUP } from "../diagram/icons.ts";
import { slotsOf } from "./timeline.ts";
import type { ActorSpec, Tint } from "./types.ts";

const SVG_NS = "http://www.w3.org/2000/svg";

export type Built = {
  /** Positioned by the player: translate, scale and opacity. */
  root: SVGGElement;
  /** Text elements by slot name. */
  slots: Map<string, SVGTextElement>;
  /** Shapes drawn around a slot, hidden while the slot is empty. */
  boxes: Map<string, SVGElement[]>;
};

type Attrs = Record<string, string | number>;

export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: SVGElement[]
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) {
    node.setAttribute(name, String(value));
  }
  node.append(...children);
  return node;
}

/** A text slot. `size` is in stage units. */
function slot(
  name: string,
  x: number,
  y: number,
  size: number,
  style: "text" | "mono" | "muted" = "text",
  anchor: "start" | "middle" | "end" = "start",
): SVGTextElement {
  return svg("text", {
    class: `s-${style}`,
    "data-slot": name,
    x,
    y,
    "font-size": size,
    "text-anchor": anchor,
  });
}

function range(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index);
}

/** The colour each kind is drawn in unless the scene picks another. */
function defaultTint(spec: ActorSpec): Tint {
  switch (spec.kind) {
    case "person":
    case "laptop":
    case "card":
    case "envelope":
      return "foam";
    case "terminal":
    case "checklist":
      return "pine";
    case "file":
    case "database":
      return "gold";
    case "server":
    case "pill":
    case "bar":
    case "lens":
      return "iris";
    case "squiggle":
      return "love";
    case "badge":
      return spec.glyph === "check"
        ? "foam"
        : spec.glyph === "question"
          ? "gold"
          : "love";
    case "box": {
      const category = ICON_CATEGORY[spec.icon];
      return category === "actor"
        ? "foam"
        : category === "flow"
          ? "pine"
          : category === "code"
            ? "iris"
            : category === "store"
              ? "gold"
              : "love";
    }
    case "bubble":
    case "lines":
    case "wire":
    case "label":
    case "arrow":
      return "muted";
    case "cell":
      return "foam";
    case "node":
      return "iris";
  }
}

/** Draws one actor. Its text slots start empty; the player fills them. */
export function buildActor(spec: ActorSpec): Built {
  const body = svg("g", { class: "sb" });
  const root = svg("g", { class: `sa sa-${spec.kind}` }, body);
  root.style.setProperty(
    "--base-tint",
    `var(--${spec.tint ?? defaultTint(spec)})`,
  );
  root.dataset.actor = spec.id;
  draw(spec, body);
  const slots = new Map<string, SVGTextElement>();
  for (const element of body.querySelectorAll<SVGTextElement>(
    "text[data-slot]",
  )) {
    slots.set(element.dataset.slot ?? "", element);
  }
  for (const name of slotsOf(spec)) {
    if (!slots.has(name)) {
      console.error(`story: ${spec.kind} 沒有畫出文字欄位「${name}」`);
    }
  }
  const boxes = new Map<string, SVGElement[]>();
  for (const element of body.querySelectorAll<SVGElement>("[data-box-for]")) {
    const name = element.dataset.boxFor ?? "";
    boxes.set(name, [...(boxes.get(name) ?? []), element]);
  }
  return { root, slots, boxes };
}

function draw(spec: ActorSpec, g: SVGGElement): void {
  switch (spec.kind) {
    case "person": {
      g.append(
        svg("path", {
          class: "s-fill",
          d: "M-24 44 C-24 8 -13 -6 0 -6 C13 -6 24 8 24 44 Z",
        }),
        svg("circle", { class: "s-fill", cx: 0, cy: -27, r: 14 }),
        slot("label", 0, 66, 16, "text", "middle"),
      );
      return;
    }
    case "laptop": {
      const w = spec.w;
      const h = Math.round(w * 0.62);
      g.append(
        svg("rect", {
          class: "s-fill",
          x: -w / 2,
          y: -h / 2,
          width: w,
          height: h,
          rx: 9,
        }),
        svg("rect", {
          class: "s-screen",
          x: -w / 2 + 6,
          y: -h / 2 + 6,
          width: w - 12,
          height: h - 12,
          rx: 5,
        }),
        svg("rect", {
          class: "s-fill",
          x: -w / 2 - 14,
          y: h / 2,
          width: w + 28,
          height: 8,
          rx: 4,
        }),
        slot("label", 0, h / 2 + 30, 16, "text", "middle"),
      );
      return;
    }
    case "terminal": {
      const { w, rows } = spec;
      const h = 34 + rows * 24 + 8;
      const left = -w / 2;
      const top = -h / 2;
      g.append(
        svg("rect", {
          class: "s-term",
          x: left,
          y: top,
          width: w,
          height: h,
          rx: 10,
        }),
        svg("path", {
          class: "s-rule",
          d: `M${left} ${top + 26} H${left + w}`,
        }),
        ...[1, 2, 3].map((dot) =>
          svg("circle", {
            class: `s-dot s-dot-${dot}`,
            cx: left + 2 + dot * 13,
            cy: top + 13,
            r: 4,
          }),
        ),
        ...range(rows).map((row) =>
          slot(`l${row + 1}`, left + 14, top + 50 + row * 24, 14, "mono"),
        ),
      );
      return;
    }
    case "file": {
      const { w, rows } = spec;
      const h = 36 + rows * 22 + 12;
      const l = -w / 2;
      const r = w / 2;
      const t = -h / 2;
      const b = h / 2;
      g.append(
        svg("path", {
          class: "s-paper",
          d: `M${l} ${t + 8} Q${l} ${t} ${l + 8} ${t} H${r - 18} L${r} ${t + 18} V${b - 8} Q${r} ${b} ${r - 8} ${b} H${l + 8} Q${l} ${b} ${l} ${b - 8} Z`,
        }),
        svg("path", { class: "s-line", d: `M${r - 18} ${t} V${t + 18} H${r}` }),
        svg("path", { class: "s-rule", d: `M${l} ${t + 32} H${r}` }),
        slot("name", l + 12, t + 22, 13, "mono"),
        svg(
          "g",
          { "data-box-for": "badge" },
          svg("rect", {
            class: "s-chip",
            x: r - 60,
            y: t + 7,
            width: 34,
            height: 18,
            rx: 9,
          }),
          slot("badge", r - 43, t + 20.5, 13, "mono", "middle"),
        ),
        ...range(rows).map((row) =>
          slot(`l${row + 1}`, l + 12, t + 52 + row * 22, 13, "mono"),
        ),
      );
      return;
    }
    case "card": {
      const { w, rows } = spec;
      const gap = spec.blankAfter ? 12 : 0;
      const h = 30 + rows * 22 + gap + 12;
      const l = -w / 2;
      const t = -h / 2;
      const rowY = (row: number): number =>
        t +
        46 +
        row * 22 +
        (spec.blankAfter && row >= spec.blankAfter ? gap : 0);
      g.append(
        svg("rect", {
          class: "s-paper",
          x: l,
          y: t,
          width: w,
          height: h,
          rx: 12,
        }),
        svg("rect", {
          class: "s-solid",
          x: l + 1,
          y: t + 12,
          width: 3,
          height: h - 24,
          rx: 1.5,
        }),
        slot("tag", l + 14, t + 20, 13, "muted"),
        ...range(rows).map((row) =>
          slot(`r${row + 1}`, l + 14, rowY(row), 13, "mono"),
        ),
      );
      if (spec.blankAfter) {
        const y = rowY(spec.blankAfter) - 17;
        g.append(
          svg("path", {
            class: "s-blank",
            d: `M${l + 14} ${y} H${l + w - 14}`,
          }),
        );
      }
      return;
    }
    case "envelope": {
      g.append(
        svg("rect", {
          class: "s-fill",
          x: -26,
          y: -18,
          width: 52,
          height: 36,
          rx: 5,
        }),
        svg("path", { class: "s-line", d: "M-24 -15 L0 4 L24 -15" }),
      );
      return;
    }
    case "server": {
      const w = 112;
      const unit = 32;
      const h = spec.units * unit + (spec.units - 1) * 6 + 16;
      const l = -w / 2;
      const t = -h / 2;
      g.append(
        svg("rect", {
          class: "s-fill",
          x: l,
          y: t,
          width: w,
          height: h,
          rx: 10,
        }),
      );
      for (const index of range(spec.units)) {
        const y = t + 8 + index * (unit + 6);
        g.append(
          svg("rect", {
            class: "s-paper",
            x: l + 8,
            y,
            width: w - 16,
            height: unit,
            rx: 6,
          }),
          svg("circle", {
            class: "s-solid",
            cx: l + 20,
            cy: y + unit / 2,
            r: 3.5,
          }),
          slot(`u${index + 1}`, l + 31, y + unit / 2 + 5, 13.5),
        );
      }
      g.append(slot("label", 0, h / 2 + 24, 16, "text", "middle"));
      return;
    }
    case "database": {
      g.append(
        svg("path", {
          class: "s-fill",
          d: "M-40 -26 V26 C-40 40 40 40 40 26 V-26",
        }),
        svg("ellipse", { class: "s-fill", cx: 0, cy: -26, rx: 40, ry: 11 }),
        svg("path", { class: "s-line", d: "M-40 0 C-40 14 40 14 40 0" }),
        slot("label", 0, 62, 16, "text", "middle"),
      );
      return;
    }
    case "checklist": {
      const { w, rows } = spec;
      const h = 16 + rows * 30 + 6;
      const l = -w / 2;
      const t = -h / 2;
      g.append(
        svg("rect", {
          class: "s-paper",
          x: l,
          y: t,
          width: w,
          height: h,
          rx: 12,
        }),
      );
      for (const row of range(rows)) {
        const y = t + 14 + row * 30;
        g.append(
          svg("rect", {
            class: "s-line",
            x: l + 14,
            y,
            width: 18,
            height: 18,
            rx: 4,
          }),
          slot(`k${row + 1}`, l + 23, y + 14.5, 15, "text", "middle"),
          slot(`c${row + 1}`, l + 42, y + 14, 14),
        );
      }
      return;
    }
    case "bubble": {
      const w = spec.w;
      g.append(
        svg("path", {
          class: "s-paper",
          d: `M${-w / 2 + 16} 14 L${-w / 2 + 8} 32 L${-w / 2 + 32} 16`,
        }),
        svg("rect", {
          class: "s-paper",
          x: -w / 2,
          y: -20,
          width: w,
          height: 40,
          rx: 18,
        }),
        // Covers the stroke where the tail meets the bubble.
        svg("path", {
          class: "s-patch",
          d: `M${-w / 2 + 17} 18.5 H${-w / 2 + 30}`,
        }),
        slot("t", 0, 6, 16, "text", "middle"),
      );
      return;
    }
    case "badge": {
      const glyphs = {
        check: "M-6 0.5 L-2 4.5 L6 -4.5",
        cross: "M-5 -5 L5 5 M5 -5 L-5 5",
        alert: "M0 -6.5 V1.5 M0 6 V6.4",
        question:
          "M-4 -3.5 A4.2 4.2 0 1 1 1.6 0.4 C0.6 0.9 0 1.6 0 2.6 M0 6.4 V6.6",
      } as const;
      g.append(
        svg("circle", { class: "s-solid", cx: 0, cy: 0, r: 13 }),
        svg("path", { class: "s-glyph", d: glyphs[spec.glyph] }),
      );
      return;
    }
    case "pill": {
      const w = spec.w;
      g.append(
        svg("rect", {
          class: "s-fill",
          x: -w / 2,
          y: -13,
          width: w,
          height: 26,
          rx: 13,
        }),
        slot("t", 0, 4.5, 13, "mono", "middle"),
      );
      return;
    }
    case "bar": {
      g.append(
        svg("rect", {
          class: "s-hl",
          x: -spec.w / 2,
          y: -spec.h / 2,
          width: spec.w,
          height: spec.h,
          rx: 4,
        }),
      );
      return;
    }
    case "lines": {
      const total = spec.widths.length * 6 + (spec.widths.length - 1) * 8;
      spec.widths.forEach((share, row) => {
        g.append(
          svg("rect", {
            class: "s-soft",
            x: -spec.w / 2,
            y: -total / 2 + row * 14,
            width: Math.max(6, spec.w * share),
            height: 6,
            rx: 3,
          }),
        );
      });
      return;
    }
    case "squiggle": {
      const half = spec.w / 2;
      let d = `M${-half} 0`;
      for (let x = -half; x < half; x += 6) d += " q1.5 -3 3 0 t3 0";
      g.append(svg("path", { class: "s-squiggle", d }));
      return;
    }
    case "lens": {
      g.append(
        svg("path", { class: "s-handle", d: "M12 12 L24 24" }),
        svg("circle", { class: "s-glass", cx: 0, cy: 0, r: 16 }),
      );
      return;
    }
    case "wire": {
      // A wire starts at the actor's x/y and runs dx/dy from there.
      g.append(
        svg("path", { class: "s-wire", d: `M0 0 L${spec.dx} ${spec.dy}` }),
      );
      return;
    }
    case "box": {
      const w = spec.w;
      const l = -w / 2;
      const icon = svg("g", {
        class: "s-icon",
        transform: `translate(${l + 12} -12)`,
      });
      icon.innerHTML = ICON_MARKUP[spec.icon];
      g.append(
        svg("rect", {
          class: "s-paper",
          x: l,
          y: -24,
          width: w,
          height: 48,
          rx: 12,
        }),
        svg("rect", {
          class: "s-tile",
          x: l + 8,
          y: -16,
          width: 32,
          height: 32,
          rx: 8,
        }),
        icon,
        slot("t", l + 50, 5.5, 15, "text"),
      );
      return;
    }
    case "cell": {
      // One box of an array, a memory slot or a hash bucket: a value inside
      // and an optional index under it.
      const w = spec.w ?? 46;
      g.append(
        svg("rect", {
          class: "s-fill",
          x: -w / 2,
          y: -23,
          width: w,
          height: 46,
          rx: 7,
        }),
        slot("v", 0, 5.5, 15, "mono", "middle"),
        slot("i", 0, 41, 13, "muted", "middle"),
      );
      return;
    }
    case "node": {
      // A tree or graph node.
      const r = spec.r ?? 24;
      g.append(
        svg("circle", { class: "s-fill", cx: 0, cy: 0, r }),
        slot("t", 0, 5, 14, "mono", "middle"),
      );
      return;
    }
    case "arrow": {
      // A solid arrow from the actor's x/y, running dx/dy, with an optional
      // label beside its middle (above a level arrow, left of an upright one).
      const { dx, dy } = spec;
      const length = Math.hypot(dx, dy) || 1;
      const ux = dx / length;
      const uy = dy / length;
      const head = (turn: number): string => {
        const x = dx - 10 * (ux * Math.cos(turn) - uy * Math.sin(turn));
        const y = dy - 10 * (uy * Math.cos(turn) + ux * Math.sin(turn));
        return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
      };
      // The label sits off the line on one side: above a level arrow and
      // left of an upright one unless the scene picks a side.
      const level = Math.abs(ux) >= Math.abs(uy);
      const side = spec.side ?? (level ? "above" : "left");
      const offset = {
        above: [0, -1],
        below: [0, 1],
        left: [-1, 0],
        right: [1, 0],
      }[side];
      const nx = offset[0] ?? 0;
      const ny = offset[1] ?? 0;
      const anchor = nx < 0 ? "end" : nx > 0 ? "start" : "middle";
      g.append(
        svg("path", {
          class: spec.dashed ? "s-arrow s-dashed" : "s-arrow",
          d: `M0 0 L${dx} ${dy}`,
        }),
        svg("path", {
          class: "s-arrow",
          d: `M${head(0.5)} L${dx} ${dy} L${head(-0.5)}`,
        }),
        slot(
          "t",
          dx / 2 + nx * 12,
          dy / 2 + ny * 12 + 4.5,
          13,
          "muted",
          anchor,
        ),
      );
      return;
    }
    case "label": {
      const size = spec.size ?? 15;
      g.append(
        slot(
          "t",
          0,
          size * 0.36,
          size,
          spec.mono ? "mono" : "muted",
          spec.anchor ?? "middle",
        ),
      );
      return;
    }
  }
}

/** The dotted ground line the characters stand on. */
export function floorLine(width: number, y: number): SVGPathElement {
  return svg("path", { class: "s-floor", d: `M14 ${y} H${width - 14}` });
}
