// Data types for story illustrations: small SVG scenes where characters and
// objects move, one caption sentence per beat. A scene file describes where
// each actor starts and what changes in every beat; story/player.ts draws
// and animates it. The pure rules live in story/timeline.ts.

import type { IconName } from "../diagram/icons.ts";

/** Theme colours an actor may be drawn in. Each is a token in styles.css. */
export type Tint =
  "foam" | "pine" | "iris" | "gold" | "rose" | "love" | "muted";

/**
 * A meaning shown by colour. The same words as the code player's marks:
 * `active` is what is happening now, `ok` a result that holds, `error` the
 * thing that is wrong, `dim` something that no longer matters.
 */
export type Tone = "none" | "active" | "ok" | "error" | "dim";

/** Text for a slot, optionally coloured by meaning. */
export type TextValue = string | { text: string; tone: Tone };

/** Line icons shared with the diagram cards (diagram/icons.ts). */
export type StoryIcon = IconName;

/** Where an actor is and how it looks at one moment. */
export type ActorState = {
  /** Centre of the actor, in stage units. */
  x: number;
  y: number;
  scale: number;
  opacity: number;
  tone: Tone;
  /** Contents of the actor's text slots. */
  text: Record<string, { text: string; tone: Tone }>;
};

type ActorBase = {
  /** Unique within the scene: lowercase letters, digits and hyphens. */
  id: string;
  /** Centre of the actor, in stage units. */
  x: number;
  y: number;
  scale?: number;
  /** 0 hides the actor until a beat shows it. Default 1. */
  opacity?: number;
  tone?: Tone;
  tint?: Tint;
  /** Initial text of the actor's slots. */
  text?: Record<string, TextValue>;
};

/**
 * Every character and prop. Sizes are in stage units; each one is drawn
 * around its centre, so `x`/`y` place the middle and scaling stays centred.
 * Text slots are listed in `slotsOf` (timeline.ts).
 */
export type ActorSpec = ActorBase &
  (
    | { kind: "person" } // slot: label
    | { kind: "laptop"; w: number } // slot: label
    | { kind: "terminal"; w: number; rows: number } // slots: l1…lN
    | { kind: "file"; w: number; rows: number } // slots: name, badge, l1…lN
    | { kind: "card"; w: number; rows: number; blankAfter?: number } // slots: tag, r1…rN
    | { kind: "envelope" }
    | { kind: "server"; units: number } // slots: label, u1…uN
    | { kind: "database" } // slot: label
    | { kind: "checklist"; w: number; rows: number } // slots: k1…kN (ticks), c1…cN
    | { kind: "bubble"; w: number } // slot: t
    | { kind: "badge"; glyph: "check" | "cross" | "alert" | "question" }
    | { kind: "pill"; w: number } // slot: t
    | { kind: "bar"; w: number; h: number }
    | { kind: "lines"; w: number; widths: number[] }
    | { kind: "squiggle"; w: number }
    | { kind: "lens" }
    | { kind: "wire"; dx: number; dy: number }
    | { kind: "box"; w: number; icon: StoryIcon } // slot: t
    | { kind: "cell"; w?: number } // slots: v (value), i (index below)
    | { kind: "node"; r?: number } // slot: t
    | {
        kind: "arrow";
        dx: number;
        dy: number;
        /** Where the label sits. Default: above a level arrow, left of an upright one. */
        side?: "above" | "below" | "left" | "right";
        /** A dashed line: a return value, or "implements" (as in the diagrams). */
        dashed?: boolean;
      } // slot: t (beside the middle)
    | {
        kind: "label";
        size?: number;
        anchor?: "start" | "middle" | "end";
        mono?: boolean;
      } // slot: t
  );

/** One change to one actor during a beat. */
export type Change = {
  actor: string;
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  tone?: Tone;
  text?: Record<string, TextValue>;
  /**
   * When the change starts, in ms from the start of the beat. `"with"`
   * starts together with the previous change. Default: once every change
   * listed before it has ended.
   */
  at?: number | "with";
  /** Duration in ms. Default depends on what changes (see timeline.ts). */
  dur?: number;
  /** Lift the path into an arc this many stage units high. */
  arc?: number;
  /** New text appears one character at a time. */
  typing?: boolean;
  /** A short grow-and-settle to point at the actor. Not kept in the state. */
  pulse?: boolean;
};

export type Beat = {
  /** One sentence in Traditional Chinese. Code in backticks. */
  caption: string;
  changes: Change[];
  /**
   * Actors the close-up camera keeps in view on a narrow screen. Default:
   * every actor this beat changes (see story/camera.ts).
   */
  focus?: string[];
};

export type StoryScene = {
  /** Same as the file name. */
  id: string;
  /** Shown above the stage, and the picture's accessible name. */
  title: string;
  /** What the picture shows, for people who cannot see it. */
  alt: string;
  /** Stage size in units. Default 480 × 300. */
  width?: number;
  height?: number;
  /** Height of the dotted ground line. Default 30 units above the bottom; null for none. */
  floor?: number | null;
  actors: ActorSpec[];
  beats: Beat[];
};
