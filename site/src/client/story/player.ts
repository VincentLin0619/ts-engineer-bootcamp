// The story illustration player. Draws a scene's actors into an inline SVG
// stage and plays its beats with animejs: one caption per beat, a numbered
// button per beat, and a play/pause button. It plays by itself in a loop
// while it is on screen; picking a beat jumps there and stops the loop.
//
// The card keeps one height: the stage has a fixed shape, the beat list is
// always the same, and the caption line reserves room for its longest text.

import { animate, cubicBezier, type JSAnimation } from "animejs";
import { formatNote } from "../player/render.ts";
import { el, MOTION, reducedMotion, setIcon, transport } from "../ui.ts";
import {
  type Box,
  between,
  CLOSE_UP_ASPECT,
  CLOSE_UP_BELOW,
  CLOSE_UP_SCALE,
  shot,
  union,
} from "./camera.ts";
import { type Built, buildActor, floorLine, svg } from "./characters.ts";
import {
  beatDuration,
  type Frame,
  type Planned,
  planBeat,
  positionAt,
  readingTime,
  resolveFrames,
  STAGE,
} from "./timeline.ts";
import type { ActorState, StoryScene, Tone } from "./types.ts";

// The site's two curves, MOTION.enter and MOTION.move in ui.ts.
const ENTER = cubicBezier(0.2, 0.7, 0.2, 1);
const MOVE = cubicBezier(0.65, 0, 0.35, 1);
/** How much a `pulse` change grows the actor at its peak. */
const PULSE = 0.1;
/** How long the close-up camera takes to reach a new shot, in ms. */
const CAMERA_MS = 700;
/** Shown before the first beat, when the illustration has not started. */
const IDLE_TEXT = "捲到這裡會自動播放，也可以點數字跳到那一步。";

let counter = 0;

const round = (value: number): number => Math.round(value * 100) / 100;

export type StoryOptions = {
  /** A list whose items follow the beats, one item per beat. */
  sync?: Element | null;
};

export class StoryPlayer {
  readonly #root: HTMLElement;
  readonly #scene: StoryScene;
  readonly #frames: Frame[];
  readonly #actors = new Map<string, Built>();
  readonly #layer = svg("g", { class: "story-actors" });
  readonly #caption = el("p", "story-caption");
  readonly #transport = transport({ play: { icon: "play", label: "播放" } });
  readonly #play = this.#transport.items.play;
  readonly #beats: HTMLButtonElement[] = [];
  readonly #sync: HTMLElement[];

  /** -1 is the starting picture, before the first beat. */
  #index = -1;
  #playing = false;
  /** Fading back to the start before the loop plays again. */
  #restarting = false;
  /** At least 40% of the card is on screen. */
  #inView = false;
  /** Paused because the browser tab went into the background. */
  #pausedHidden = false;
  /** The learner paused or picked a beat: do not start again by itself. */
  #userStopped = false;
  #timer: number | undefined;
  #running: JSAnimation[] = [];
  /** Bumped on every cancel, so a stale callback does nothing. */
  #token = 0;
  #measuredWidth = -1;
  readonly #stage = svg("svg", { class: "story-svg" }) as SVGSVGElement;
  readonly #stageBox = el("div", "story-stage");
  /** Narrow screen: show a readable window of the stage (camera.ts). */
  #closeUp = false;
  /** What each beat's close-up keeps in view; measured on first use. */
  #focus: (Box | undefined)[] | undefined;
  /** The part of the stage on screen now (the SVG viewBox). */
  #view: Box = { x: 0, y: 0, w: 0, h: 0 };
  #camera: JSAnimation | undefined;

  constructor(
    root: HTMLElement,
    scene: StoryScene,
    options: StoryOptions = {},
  ) {
    this.#root = root;
    this.#scene = scene;
    this.#frames = resolveFrames(scene);
    this.#sync = options.sync
      ? Array.from(options.sync.children).filter(
          (item): item is HTMLElement => item instanceof HTMLElement,
        )
      : [];
    this.#build();
    if (reducedMotion()) {
      // No movement: show the end of the first beat and wait for the learner.
      this.#show(0, false);
    } else {
      this.#applyFrame(this.#frames[0]);
      this.#setCaption(IDLE_TEXT);
      this.#markBeats();
    }
    this.#watchSize();
    this.#watchVisibility();
  }

  // --- building ------------------------------------------------------------

  #build(): void {
    const root = this.#root;
    const scene = this.#scene;
    root.classList.add("story");
    root.replaceChildren();

    const head = el("div", "story-head");
    head.append(el("p", "story-title", scene.title));

    const width = scene.width ?? STAGE.width;
    const height = scene.height ?? STAGE.height;
    counter += 1;
    const titleId = `story-${scene.id}-title-${counter}`;
    const descId = `story-${scene.id}-desc-${counter}`;
    const title = svg("title", { id: titleId });
    title.textContent = scene.title;
    const desc = svg("desc", { id: descId });
    desc.textContent = scene.alt;
    const stage = this.#stage;
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-labelledby", titleId);
    stage.setAttribute("aria-describedby", descId);
    this.#setView({ x: 0, y: 0, w: width, h: height });
    stage.append(title, desc);
    const floor = scene.floor === undefined ? height - 30 : scene.floor;
    if (floor !== null) stage.append(floorLine(width, floor));
    for (const spec of scene.actors) {
      const built = buildActor(spec);
      this.#actors.set(spec.id, built);
      this.#layer.append(built.root);
    }
    stage.append(this.#layer);
    const stageBox = this.#stageBox;
    stageBox.append(stage);

    const list = el("ol", "story-beats");
    list.setAttribute("aria-label", "步驟");
    scene.beats.forEach((beat, index) => {
      const item = el("li");
      const button = el("button", "story-beat");
      button.type = "button";
      const number = el("span", "story-beat-num", String(index + 1));
      number.setAttribute("aria-hidden", "true");
      const text = el("span", "story-beat-text");
      text.innerHTML = formatNote(beat.caption);
      button.append(number, text);
      button.setAttribute(
        "aria-label",
        `第 ${index + 1} 步：${text.textContent}`,
      );
      button.addEventListener("click", () => this.#pick(index));
      item.append(button);
      list.append(item);
      this.#beats.push(button);
    });

    const controls = el("div", "story-controls");
    controls.append(this.#transport.host, list);
    this.#play.addEventListener("click", () => {
      if (this.#playing) {
        this.#userStopped = true;
        this.#pause();
      } else {
        this.#userStopped = false;
        // The learner asked it to play: read each caption as it comes.
        this.#caption.setAttribute("aria-live", "polite");
        this.#start();
      }
    });

    // Not read while it loops by itself; a picked beat's button already
    // carries its caption.
    this.#caption.setAttribute("aria-live", "off");
    const side = el("div", "story-side");
    side.append(controls, this.#caption);

    const body = el("div", "story-body");
    body.append(stageBox, side);
    root.append(head, body);

    root.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      // Alt+← is the browser's back button; leave modified keys alone.
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) {
        return;
      }
      event.preventDefault();
      // Count from the beat button that has focus, else from the beat shown.
      const focused = this.#beats.indexOf(event.target as HTMLButtonElement);
      const from = focused >= 0 ? focused : this.#index;
      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = Math.max(
        0,
        Math.min(this.#scene.beats.length - 1, from + step),
      );
      this.#pick(next);
      this.#beats[next]?.focus();
    });
  }

  /** The learner picked a beat: stop the loop and show it. */
  #pick(index: number): void {
    this.#userStopped = true;
    this.#caption.setAttribute("aria-live", "off");
    this.#pause();
    this.#show(index, true);
  }

  // --- drawing -------------------------------------------------------------

  #applyFrame(frame: Frame | undefined): void {
    if (!frame) return;
    for (const [id, state] of frame) this.#write(id, state);
  }

  /** Puts an actor exactly in `state`. */
  #write(id: string, state: ActorState): void {
    const built = this.#actors.get(id);
    if (!built) return;
    this.#place(built, state.x, state.y, state.scale, state.opacity);
    built.root.dataset.tone = state.tone;
    for (const [name, value] of Object.entries(state.text)) {
      this.#setText(built, name, value.text, value.tone);
    }
  }

  #place(
    built: Built,
    x: number,
    y: number,
    scale: number,
    opacity: number,
  ): void {
    const scaled =
      Math.abs(scale - 1) < 0.0005 ? "" : ` scale(${round(scale)})`;
    built.root.setAttribute(
      "transform",
      `translate(${round(x)} ${round(y)})${scaled}`,
    );
    built.root.style.opacity = String(round(opacity));
    // A hidden actor is taken out of painting and hit testing altogether.
    built.root.style.visibility = opacity <= 0.001 ? "hidden" : "";
  }

  #setText(built: Built, name: string, text: string, tone: Tone): void {
    const node = built.slots.get(name);
    if (!node) return;
    if (node.textContent !== text) node.textContent = text;
    node.dataset.tone = tone;
    for (const box of built.boxes.get(name) ?? []) {
      box.style.display = text === "" ? "none" : "";
    }
  }

  // --- beats ---------------------------------------------------------------

  /** Shows beat `index`: animated from the previous beat, or at its end. */
  #show(index: number, animated: boolean): void {
    const beat = this.#scene.beats[index];
    if (!beat) return;
    this.#cancel();
    this.#index = index;
    const before = this.#frames[index];
    if (animated && !reducedMotion() && before) {
      this.#applyFrame(before);
      for (const item of planBeat(before, beat).items) this.#run(item);
    } else {
      this.#applyFrame(this.#frames[index + 1]);
    }
    this.#setCaption(beat.caption);
    this.#markBeats();
    this.#aim(index, animated);
    if (!this.#playing) this.#labelPlay();
  }

  /** Animates one change of the current beat. */
  #run(item: Planned): void {
    const built = this.#actors.get(item.change.actor);
    if (!built) return;
    const { change, from, to } = item;
    const moving = from.x !== to.x || from.y !== to.y;
    const typed = change.typing ? Object.keys(change.text ?? {}) : [];
    const proxy = { p: 0 };
    let begun = false;
    const token = this.#token;

    const begin = (): void => {
      begun = true;
      built.root.dataset.tone = to.tone;
      for (const name of Object.keys(change.text ?? {})) {
        const value = to.text[name];
        if (!value) continue;
        // Typed text starts empty and grows; other text changes at once.
        this.#setText(
          built,
          name,
          typed.includes(name) ? "" : value.text,
          value.tone,
        );
      }
    };
    const draw = (progress: number): void => {
      const { x, y } = positionAt(from, to, progress, change.arc ?? 0);
      const pulse = change.pulse ? 1 + PULSE * Math.sin(Math.PI * progress) : 1;
      const scale = (from.scale + (to.scale - from.scale) * progress) * pulse;
      const opacity = from.opacity + (to.opacity - from.opacity) * progress;
      this.#place(built, x, y, scale, opacity);
      for (const name of typed) {
        const value = to.text[name];
        if (!value) continue;
        const shown = Math.round(value.text.length * progress);
        this.#setText(built, name, value.text.slice(0, shown), value.tone);
      }
    };

    const animation = animate(proxy, {
      p: 1,
      delay: item.start,
      duration: item.duration,
      // Typing and pulses keep a steady pace; travel eases in and out.
      ease: moving ? MOVE : typed.length > 0 || change.pulse ? "linear" : ENTER,
      onBegin: begin,
      onUpdate: () => {
        if (token !== this.#token) return;
        if (!begun) begin();
        draw(proxy.p);
      },
      onComplete: () => {
        if (token !== this.#token) return;
        if (!begun) begin();
        draw(1);
        this.#write(change.actor, to);
      },
    });
    this.#running.push(animation);
  }

  #cancel(): void {
    this.#token += 1;
    this.#restarting = false;
    for (const animation of this.#running) animation.cancel();
    this.#running = [];
    this.#layer.style.opacity = "";
  }

  #setCaption(text: string): void {
    const html = formatNote(text);
    if (this.#caption.innerHTML === html) return;
    this.#caption.innerHTML = html;
    if (!reducedMotion() && this.#measuredWidth > 0) {
      this.#caption.animate(
        [
          { opacity: 0, transform: "translateY(4px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: MOTION.base, easing: MOTION.enter },
      );
    }
  }

  #markBeats(): void {
    this.#beats.forEach((button, index) => {
      if (index === this.#index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.dataset.state =
        index < this.#index ? "done" : index === this.#index ? "now" : "next";
    });
    this.#sync.forEach((item, index) => {
      item.classList.toggle("is-current", index === this.#index);
    });
  }

  // --- playback ------------------------------------------------------------

  #start(): void {
    if (this.#restarting) return;
    this.#playing = true;
    setIcon(this.#play, "pause", "暫停");
    const last = this.#scene.beats.length - 1;
    if (this.#index >= last) {
      this.#restart();
      return;
    }
    this.#show(this.#index + 1, true);
    this.#schedule();
  }

  #pause(): void {
    this.#playing = false;
    window.clearTimeout(this.#timer);
    if (this.#restarting) {
      // Stopped while fading back to the start: stay on the last beat.
      this.#show(this.#scene.beats.length - 1, false);
    }
    this.#labelPlay();
  }

  /** The play button says what pressing it will do from here. */
  #labelPlay(): void {
    const last = this.#scene.beats.length - 1;
    const label =
      this.#index >= last ? "重新播放" : this.#index >= 0 ? "繼續播放" : "播放";
    setIcon(this.#play, "play", label);
  }

  /** Waits for the current beat to play and be read, then moves on. */
  #schedule(): void {
    window.clearTimeout(this.#timer);
    const beat = this.#scene.beats[this.#index];
    const before = this.#frames[this.#index];
    if (!beat || !before) return;
    const wait = reducedMotion()
      ? readingTime(beat.caption)
      : beatDuration(planBeat(before, beat), beat.caption);
    this.#timer = window.setTimeout(() => {
      if (!this.#playing) return;
      if (this.#index >= this.#scene.beats.length - 1) {
        if (reducedMotion()) {
          // Without movement it does not loop: stop on the last beat.
          this.#pause();
          return;
        }
        this.#restart();
        return;
      }
      this.#show(this.#index + 1, true);
      this.#schedule();
    }, wait);
  }

  /** Fades back to the starting picture and plays from the first beat. */
  #restart(): void {
    if (reducedMotion()) {
      this.#show(0, false);
      this.#schedule();
      return;
    }
    this.#cancel();
    this.#restarting = true;
    const token = this.#token;
    const fadeOut = animate(this.#layer, {
      opacity: [1, 0],
      duration: MOTION.base,
      ease: ENTER,
      onComplete: () => {
        if (token !== this.#token) return;
        this.#index = -1;
        this.#applyFrame(this.#frames[0]);
        this.#markBeats();
        this.#aim(-1, false);
        const fadeIn = animate(this.#layer, {
          opacity: [0, 1],
          duration: MOTION.base,
          ease: ENTER,
          onComplete: () => {
            if (token !== this.#token) return;
            this.#restarting = false;
            if (!this.#playing) return;
            this.#show(0, true);
            this.#schedule();
          },
        });
        this.#running.push(fadeIn);
      },
    });
    this.#running.push(fadeOut);
  }

  #watchVisibility(): void {
    if (reducedMotion()) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // The ratio, not isIntersecting: that is true from the first pixel.
          this.#inView = entry.intersectionRatio >= 0.4;
          if (this.#inView && !this.#playing && !this.#userStopped) {
            this.#start();
          } else if (!this.#inView && this.#playing) {
            this.#pause();
          }
        }
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(this.#root);
    // A background tab stops the drawing (animejs) but not the timers.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.#playing) {
        this.#pausedHidden = true;
        this.#pause();
      } else if (!document.hidden && this.#pausedHidden) {
        this.#pausedHidden = false;
        if (this.#inView && !this.#userStopped) this.#start();
      }
    });
  }

  // --- close-up camera -----------------------------------------------------

  /** Turns the close-up camera on or off for the card's current width. */
  #frame(): void {
    const width = this.#scene.width ?? STAGE.width;
    const shown = this.#stageBox.clientWidth;
    this.#closeUp = shown > 0 && shown / width < CLOSE_UP_BELOW;
    this.#stageBox.classList.toggle("is-close", this.#closeUp);
    this.#stageBox.style.aspectRatio = this.#closeUp
      ? String(CLOSE_UP_ASPECT)
      : "";
    this.#camera?.cancel();
    this.#camera = undefined;
    this.#setView(this.#shotFor(this.#index));
  }

  /** Moves the camera to the shot for beat `index` (-1: the start). */
  #aim(index: number, animated: boolean): void {
    const target = this.#shotFor(index);
    this.#camera?.cancel();
    this.#camera = undefined;
    if (!animated || !this.#closeUp || reducedMotion()) {
      this.#setView(target);
      return;
    }
    const from = { ...this.#view };
    const proxy = { p: 0 };
    this.#camera = animate(proxy, {
      p: 1,
      duration: CAMERA_MS,
      ease: MOVE,
      onUpdate: () => this.#setView(between(from, target, proxy.p)),
      onComplete: () => this.#setView(target),
    });
  }

  /** The part of the stage to show for beat `index`. */
  #shotFor(index: number): Box {
    const stage = {
      width: this.#scene.width ?? STAGE.width,
      height: this.#scene.height ?? STAGE.height,
    };
    if (!this.#closeUp) return { x: 0, y: 0, w: stage.width, h: stage.height };
    // The start is a wide shot; a beat without a focus keeps the last one.
    const focus = this.#focusBoxes();
    let box: Box | undefined;
    for (let at = index; at >= 0 && !box; at -= 1) box = focus[at];
    const minWidth = this.#stageBox.clientWidth / CLOSE_UP_SCALE;
    return shot(box, stage, minWidth, CLOSE_UP_ASPECT);
  }

  /**
   * Where each beat's focus actors end up (and start, if they travel), in
   * stage units. Each actor's own outline is measured once; reading it
   * changes nothing on screen.
   */
  #focusBoxes(): (Box | undefined)[] {
    if (this.#focus) return this.#focus;
    const outlines = new Map<string, Box>();
    for (const [id, built] of this.#actors) {
      const box = built.root.getBBox();
      if (box.width > 0 || box.height > 0) {
        outlines.set(id, { x: box.x, y: box.y, w: box.width, h: box.height });
      }
    }
    // Not drawn yet: show the whole stage and measure again next time.
    if (outlines.size === 0) return [];
    this.#focus = this.#scene.beats.map((beat, index) => {
      const before = this.#frames[index];
      const after = this.#frames[index + 1];
      if (!before || !after) return undefined;
      const picked = beat.focus !== undefined;
      const ids = beat.focus ?? beat.changes.map((change) => change.actor);
      let box: Box | undefined;
      for (const id of new Set(ids)) {
        const outline = outlines.get(id);
        const end = after.get(id);
        if (!outline || !end) continue;
        const start = before.get(id);
        const travels = start && (start.x !== end.x || start.y !== end.y);
        for (const state of travels ? [end, start] : [end]) {
          // An actor leaving the picture is not worth following.
          if (!state || (!picked && state.opacity < 0.05)) continue;
          box = union(box, {
            x: state.x + outline.x * state.scale,
            y: state.y + outline.y * state.scale,
            w: outline.w * state.scale,
            h: outline.h * state.scale,
          });
        }
      }
      return box;
    });
    return this.#focus;
  }

  #setView(box: Box): void {
    this.#view = box;
    this.#stage.setAttribute(
      "viewBox",
      `${round(box.x)} ${round(box.y)} ${round(box.w)} ${round(box.h)}`,
    );
  }

  // --- fixed height --------------------------------------------------------

  /**
   * Gives the caption line room for its longest text at this width, so the
   * card does not grow or shrink from beat to beat.
   */
  #reserve(): void {
    if (this.#root.clientWidth === 0) return;
    const caption = this.#caption;
    const shown = caption.innerHTML;
    caption.style.minHeight = "";
    let tallest = 0;
    for (const text of [
      IDLE_TEXT,
      ...this.#scene.beats.map((beat) => beat.caption),
    ]) {
      caption.innerHTML = formatNote(text);
      tallest = Math.max(tallest, caption.getBoundingClientRect().height);
    }
    caption.innerHTML = shown;
    caption.style.minHeight = `${Math.ceil(tallest)}px`;
  }

  #watchSize(): void {
    new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width === this.#measuredWidth) return;
      this.#measuredWidth = width;
      this.#frame();
      this.#reserve();
    }).observe(this.#root);
    // A web font that arrives late can change where a caption wraps.
    document.fonts.addEventListener("loadingdone", () => {
      // Text measured with a fallback font: measure the close-ups again.
      this.#focus = undefined;
      this.#reserve();
    });
  }
}
