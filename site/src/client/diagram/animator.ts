// Step-by-step playback for Mermaid diagrams. Lighting and dimming are CSS
// classes on the SVG elements. While a step plays, a dotted line flows along
// the step's edge (or message) and a chip with the edge's text rides on it.
// Both are temporary SVG elements animated with animejs; the edge itself
// keeps its own solid or dashed style.

import {
  animate,
  svg as animeSvg,
  createTimeline,
  cubicBezier,
  type JSAnimation,
} from "animejs";
import { glass } from "#glass";
import {
  el,
  MOTION,
  reducedMotion,
  setIcon,
  speedTabs,
  transport,
} from "../ui.ts";
import { judgePick, type QuestStep, starsFor } from "./quest.ts";
import {
  type DiagramPlan,
  type DiagramStep,
  type Pickable,
  planDiagram,
} from "./steps.ts";

const SVG_NS = "http://www.w3.org/2000/svg";
/** Diagrams with more steps than this show a progress line instead of dots. */
const MAX_DOTS = 12;
// The site's two curves, MOTION.enter and MOTION.move in ui.ts, as animejs
// eases (animejs v4 does not parse CSS `cubic-bezier()` strings).
const ENTER = cubicBezier(0.2, 0.7, 0.2, 1);
const MOVE = cubicBezier(0.65, 0, 0.35, 1);

/** Shown when the learner picks a later, equally valid way out of a box. */
const SIBLING_NOTE = "這條路也對，等一下會走到。先看這一條：";

const instances = new WeakMap<HTMLElement, DiagramAnimator>();

/**
 * Stops every animator before its diagram is re-rendered, so none keeps
 * writing to an SVG that Mermaid is about to replace.
 */
export function detachDiagramAnimators(root: ParentNode = document): void {
  for (const pre of root.querySelectorAll<HTMLElement>("pre.mermaid")) {
    instances.get(pre)?.destroy();
    instances.delete(pre);
  }
}

/** (Re)attaches an animator to every rendered Mermaid diagram. */
export function attachDiagramAnimators(root: ParentNode = document): void {
  for (const pre of root.querySelectorAll<HTMLElement>("pre.mermaid")) {
    instances.get(pre)?.destroy();
    instances.delete(pre);
    const svg = pre.querySelector("svg");
    if (!svg) continue;
    const plan = planDiagram(svg, pre.dataset.src ?? "");
    if (!plan) continue;
    instances.set(pre, new DiagramAnimator(pre, svg, plan));
  }
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  className: string,
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NS, tag);
  element.setAttribute("class", className);
  return element;
}

/** The route of a step as path data, in its element's own coordinates. */
function routeOf(step: DiagramStep): string | undefined {
  const motion = step.motion;
  if (!motion) return undefined;
  if (motion.kind === "path") {
    return motion.element.getAttribute("d") ?? undefined;
  }
  const line = motion.element;
  return `M ${line.x1.baseVal.value} ${line.y1.baseVal.value} L ${line.x2.baseVal.value} ${line.y2.baseVal.value}`;
}

class DiagramAnimator {
  readonly #svg: SVGSVGElement;
  readonly #plan: DiagramPlan;
  readonly #bar = el("div", "diagram-bar");
  readonly #caption = el("p", "diagram-caption");
  readonly #badge = el("span", "diagram-step");
  readonly #text = el("span", "diagram-caption-text");
  readonly #progress = el("span", "diagram-dots");
  readonly #marks: HTMLElement[] = [];
  readonly #transport = transport({
    first: { icon: "first", label: "回到完整的圖" },
    prev: { icon: "prev", label: "上一步" },
    play: { icon: "play", label: "播放流程" },
    next: { icon: "next", label: "下一步" },
  });
  readonly #first = this.#transport.items.first;
  readonly #prev = this.#transport.items.prev;
  readonly #play = this.#transport.items.play;
  readonly #next = this.#transport.items.next;
  readonly #questButton = glass.button({
    label: "闖關",
    title: "自己走一遍：點出每一步會到哪裡",
    size: "md",
  });
  /** Stops the pick listeners when the animator is thrown away. */
  readonly #listeners = new AbortController();
  /**
   * 闖關 mode, while it runs: the learner is asked where each step goes
   * and answers by picking a box on the diagram.
   */
  #quest:
    | {
        asked: number;
        firstTry: number;
        misses: number;
        waiting: "pick" | "next" | "done";
      }
    | undefined;

  /** -1 means idle: the whole diagram is shown and nothing is dimmed. */
  #index = -1;
  #speed = 1;
  #playing = false;
  #timer: number | undefined;
  /** Bumped on every cancel, so a stale flow cannot finish later. */
  #flowToken = 0;
  /** Undo actions for the running flow: stop animations, remove elements. */
  #cleanups: (() => void)[] = [];
  #measuredWidth = -1;
  readonly #sizeWatcher = new ResizeObserver((entries) => {
    const width = Math.round(entries[0]?.contentRect.width ?? 0);
    if (width === this.#measuredWidth) return;
    this.#measuredWidth = width;
    this.#reserveCaption();
  });
  /** A web font that arrives late can change where a caption wraps. */
  readonly #onFontsLoaded = (): void => this.#reserveCaption();

  constructor(pre: HTMLElement, svg: SVGSVGElement, plan: DiagramPlan) {
    this.#svg = svg;
    this.#plan = plan;

    this.#caption.setAttribute("aria-live", "polite");
    this.#caption.append(this.#badge, this.#text);
    this.#buildProgress();
    const speed = speedTabs((value) => {
      this.#speed = value;
    });
    this.#bar.append(
      this.#transport.host,
      this.#caption,
      this.#progress,
      speed.host,
    );
    if (this.#canQuest) {
      this.#questButton.element.setAttribute("aria-pressed", "false");
      this.#transport.host.after(this.#questButton.host);
      this.#questButton.addEventListener("click", () => {
        if (this.#quest) this.#endQuest();
        else this.#startQuest();
      });
      this.#watchPicks();
    }
    const container = pre.closest(".diagram") ?? pre.parentElement;
    container?.append(this.#bar);

    this.#first.addEventListener("click", () => {
      if (this.#quest) this.#startQuest();
      else this.#goIdle();
    });
    this.#prev.addEventListener("click", () => {
      this.#pause();
      if (this.#index <= 0) this.#goIdle();
      else this.#show(this.#index - 1, false);
    });
    this.#next.addEventListener("click", () => {
      this.#pause();
      this.#show(Math.min(this.#index + 1, this.#plan.steps.length - 1), true);
    });
    this.#play.addEventListener("click", () => {
      const quest = this.#quest;
      if (!quest) this.#toggle();
      else if (quest.waiting === "next") this.#ask(this.#index + 1);
      else if (quest.waiting === "done") this.#startQuest();
    });

    this.#goIdle();
    this.#sizeWatcher.observe(this.#bar);
    document.fonts.addEventListener("loadingdone", this.#onFontsLoaded);
  }

  destroy(): void {
    if (this.#quest) this.#endQuest();
    this.#listeners.abort();
    this.#sizeWatcher.disconnect();
    document.fonts.removeEventListener("loadingdone", this.#onFontsLoaded);
    this.#pause();
    this.#cancelFlow();
    this.#bar.remove();
    this.#clearClasses();
  }

  /**
   * Keeps the bar one height: room for the longest caption, so the card
   * does not grow and shrink while the steps play.
   */
  #reserveCaption(): void {
    if (this.#bar.clientWidth === 0) return;
    const shown = {
      text: this.#text.textContent,
      badge: this.#badge.textContent,
      badgeHidden: this.#badge.hidden,
    };
    this.#caption.style.minHeight = "";
    this.#badge.hidden = false;
    this.#badge.textContent = String(this.#plan.steps.length);
    let tallest = 0;
    for (const caption of [
      this.#idleText,
      ...this.#plan.steps.map((step) => step.caption),
      ...this.#questTexts(),
    ]) {
      this.#text.textContent = caption;
      tallest = Math.max(tallest, this.#caption.getBoundingClientRect().height);
    }
    this.#text.textContent = shown.text;
    this.#badge.textContent = shown.badge;
    this.#badge.hidden = shown.badgeHidden;
    this.#caption.style.minHeight = `${Math.ceil(tallest)}px`;
  }

  get #idleText(): string {
    return this.#canQuest
      ? `這張圖有 ${this.#total} 個步驟。按 ▶ 一步一步看，或按「闖關」自己走一遍。`
      : `這張圖有 ${this.#total} 個步驟，按 ▶ 從頭一步一步看。`;
  }

  // --- 闖關 ----------------------------------------------------------------

  /** Worth offering when there is something to choose between. */
  get #canQuest(): boolean {
    const questions = this.#plan.steps.filter((step) => step.ask && step.pulse);
    return this.#plan.pickable.length >= 3 && questions.length >= 2;
  }

  /** Every text 闖關 mode can show, so the bar can keep one height. */
  #questTexts(): string[] {
    if (!this.#canQuest) return [];
    const longestName = this.#plan.pickable
      .map((item) => item.name)
      .reduce((a, b) => (b.length > a.length ? b : a), "");
    const texts = [this.#doneText(this.#total, this.#total)];
    for (const step of this.#plan.steps) {
      if (!step.ask) continue;
      texts.push(
        this.#askText(step.ask),
        this.#missText(longestName, step.ask),
        `${SIBLING_NOTE}${step.caption}`,
      );
    }
    return texts;
  }

  #askText(ask: string): string {
    return `${ask}在圖上點出來。`;
  }

  #missText(name: string, ask: string): string {
    return `不是「${name}」。${ask}`;
  }

  #doneText(asked: number, firstTry: number): string {
    const stars = starsFor(firstTry, asked);
    return `${"★".repeat(stars)}${"☆".repeat(3 - stars)} 走完了！${asked} 關裡，有 ${firstTry} 關第一次就答對。`;
  }

  #pickableOf(target: EventTarget | null): Pickable | undefined {
    if (!(target instanceof Element)) return undefined;
    return this.#plan.pickable.find((item) =>
      [item.element, ...item.also].some((box) => box.contains(target)),
    );
  }

  #watchPicks(): void {
    const signal = this.#listeners.signal;
    this.#svg.addEventListener(
      "click",
      (event) => {
        const picked = this.#pickableOf(event.target);
        if (picked) this.#pick(picked);
      },
      { signal },
    );
    this.#svg.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const picked = this.#pickableOf(event.target);
        if (!picked || !this.#quest) return;
        event.preventDefault();
        this.#pick(picked);
      },
      { signal },
    );
  }

  #startQuest(): void {
    this.#pause();
    this.#cancelFlow();
    this.#clearClasses();
    this.#quest = { asked: 0, firstTry: 0, misses: 0, waiting: "pick" };
    this.#svg.classList.add("is-animating", "is-quest");
    this.#questButton.label = "結束闖關";
    this.#questButton.element.setAttribute("aria-pressed", "true");
    for (const item of this.#plan.pickable) {
      for (const box of [item.element, ...item.also]) {
        box.classList.add("quest-pick");
        box.setAttribute("tabindex", "0");
        box.setAttribute("role", "button");
        box.setAttribute("aria-label", item.name);
      }
    }
    this.#ask(0);
  }

  #endQuest(): void {
    this.#quest = undefined;
    this.#svg.classList.remove("is-quest");
    this.#questButton.label = "闖關";
    this.#questButton.element.setAttribute("aria-pressed", "false");
    for (const item of this.#plan.pickable) {
      for (const box of [item.element, ...item.also]) {
        box.classList.remove("quest-pick", "quest-hint", "quest-right");
        box.removeAttribute("tabindex");
        box.removeAttribute("role");
        box.removeAttribute("aria-label");
      }
    }
    this.#play.disabled = false;
    this.#goIdle();
  }

  /** Asks where step `index` goes, or ends the round after the last one. */
  #ask(index: number): void {
    const quest = this.#quest;
    if (!quest) return;
    const step = this.#plan.steps[index];
    const last = this.#plan.steps.length - 1;
    if (!step || index >= last) {
      this.#finishQuest();
      return;
    }
    quest.misses = 0;
    // Nothing to choose (a call to itself, a line into a group): show it.
    if (!step.ask || !step.pulse) {
      this.#show(index, true);
      quest.waiting = "next";
      this.#setQuestControls();
      return;
    }
    this.#cancelFlow();
    this.#index = index;
    this.#svg.classList.add("is-animating");
    const lit = this.#litUpTo(index - 1);
    for (const element of step.revealFirst ?? []) lit.add(element);
    if (step.origin) lit.add(step.origin);
    this.#applyLit(lit, step.origin ? [step.origin] : []);
    this.#badge.hidden = false;
    this.#badge.textContent = String(index + 1);
    this.#text.textContent = this.#askText(step.ask);
    this.#setProgress(index - 1);
    quest.waiting = "pick";
    this.#setQuestControls();
    this.#bringIntoView(step.origin);
  }

  #pick(picked: Pickable): void {
    const quest = this.#quest;
    const step = this.#plan.steps[this.#index];
    if (quest?.waiting !== "pick" || !step?.ask) return;
    const asQuestStep = (item: DiagramStep): QuestStep<Element> => ({
      ...(item.origin ? { origin: item.origin } : {}),
      ...(item.ask ? { ask: item.ask } : {}),
      ...(item.pulse ? { target: item.pulse } : {}),
    });
    const verdict = judgePick(
      picked.element,
      asQuestStep(step),
      this.#plan.steps.slice(this.#index + 1).map(asQuestStep),
    );
    if (verdict === "wrong") {
      quest.misses += 1;
      this.#shake(picked.element);
      this.#text.textContent = this.#missText(picked.name, step.ask);
      // After two misses the answer is outlined.
      if (quest.misses >= 2) step.pulse?.classList.add("quest-hint");
      return;
    }
    quest.asked += 1;
    if (quest.misses === 0) quest.firstTry += 1;
    step.pulse?.classList.remove("quest-hint");
    this.#celebrate(step.pulse);
    this.#show(this.#index, true);
    this.#text.textContent =
      verdict === "sibling"
        ? `${SIBLING_NOTE}${step.caption}`
        : `答對了。${step.caption}`;
    quest.waiting = "next";
    this.#setQuestControls();
    this.#play.focus();
  }

  #finishQuest(): void {
    const quest = this.#quest;
    if (!quest) return;
    const last = this.#plan.steps.length - 1;
    this.#cancelFlow();
    this.#index = last;
    this.#applyLit(this.#litUpTo(last), []);
    this.#badge.hidden = true;
    this.#text.textContent = this.#doneText(quest.asked, quest.firstTry);
    this.#setProgress(last);
    quest.waiting = "done";
    this.#setQuestControls();
  }

  /** In 闖關 mode the round button means "next question" or "again". */
  #setQuestControls(): void {
    const quest = this.#quest;
    if (!quest) return;
    this.#first.disabled = false;
    this.#prev.disabled = true;
    this.#next.disabled = true;
    this.#play.disabled = quest.waiting === "pick";
    if (quest.waiting === "done") setIcon(this.#play, "play", "再闖一次");
    else setIcon(this.#play, "next", "下一關");
  }

  /** The picked box's outline flashes green for a right answer. */
  #celebrate(target: Element | undefined): void {
    if (!target || reducedMotion()) return;
    target.classList.remove("quest-right");
    // Reading a layout value restarts the CSS animation on a second win.
    void target.getBoundingClientRect();
    target.classList.add("quest-right");
    window.setTimeout(() => target.classList.remove("quest-right"), 900);
  }

  /** A short sideways shake for a wrong pick. */
  #shake(target: Element): void {
    if (reducedMotion()) return;
    const base = target.getAttribute("transform");
    if (base && !base.startsWith("translate")) return;
    const state = { time: 0 };
    const offset = (): number =>
      Math.sin(state.time * Math.PI * 4) * (1 - state.time) * 6;
    if (!(target instanceof SVGGraphicsElement)) return;
    const restore = (): void => {
      if (base) target.setAttribute("transform", base);
      else target.style.translate = "";
    };
    const shake = animate(state, {
      time: 1,
      duration: 380,
      ease: (time: number) => time,
      onUpdate: () => {
        // Mermaid positions nodes with the attribute, so the offset is
        // appended to it; other boxes take a CSS translate.
        if (base) {
          target.setAttribute("transform", `${base} translate(${offset()} 0)`);
        } else {
          target.style.translate = `${offset()}px 0`;
        }
      },
      onComplete: restore,
    });
    this.#cleanups.push(() => {
      shake.cancel();
      restore();
    });
  }

  /** Wide diagrams scroll sideways; keep the box in question on screen. */
  #bringIntoView(target: Element | undefined): void {
    const scroller = this.#svg.closest<HTMLElement>(".diagram-scroll");
    if (!target || !scroller) return;
    if (scroller.scrollWidth <= scroller.clientWidth) return;
    const box = target.getBoundingClientRect();
    const frame = scroller.getBoundingClientRect();
    const centre = box.left + box.width / 2 - (frame.left + frame.width / 2);
    scroller.scrollTo({
      left: scroller.scrollLeft + centre,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }

  // --- caption bar ---------------------------------------------------------

  /** Number of real steps; the closing "whole diagram" step is not counted. */
  get #total(): number {
    return this.#plan.steps.length - 1;
  }

  #buildProgress(): void {
    this.#progress.setAttribute("role", "img");
    if (this.#total <= MAX_DOTS) {
      for (let index = 0; index < this.#total; index += 1) {
        const dot = el("i");
        this.#marks.push(dot);
        this.#progress.append(dot);
      }
      return;
    }
    const line = el("span", "diagram-progress");
    const fill = el("i");
    line.append(fill);
    this.#marks.push(fill);
    this.#progress.append(line);
  }

  #setProgress(index: number): void {
    const total = this.#total;
    const done = index >= total ? total : index + 1;
    if (total <= MAX_DOTS) {
      this.#marks.forEach((dot, at) => {
        dot.classList.toggle("on", at < done);
      });
    } else if (this.#marks[0]) {
      this.#marks[0].style.width = `${(done / total) * 100}%`;
    }
    this.#progress.setAttribute(
      "aria-label",
      index < 0
        ? `共 ${total} 步`
        : index >= total
          ? "完成"
          : `第 ${index + 1} / ${total} 步`,
    );
  }

  // --- state ---------------------------------------------------------------

  #clearClasses(): void {
    this.#svg.classList.remove("is-animating");
    for (const element of this.#svg.querySelectorAll(
      ".anim-lit, .anim-focus",
    )) {
      element.classList.remove("anim-lit", "anim-focus");
    }
  }

  #goIdle(): void {
    // Reset the step first: #pause() names the play button after it.
    this.#index = -1;
    this.#pause();
    this.#cancelFlow();
    this.#clearClasses();
    this.#badge.hidden = true;
    this.#text.textContent = this.#idleText;
    this.#setProgress(-1);
    this.#first.disabled = true;
    this.#prev.disabled = true;
    this.#next.disabled = false;
  }

  #litUpTo(index: number): Set<Element> {
    const lit = new Set<Element>();
    for (const step of this.#plan.steps.slice(0, index + 1)) {
      for (const element of step.reveal) lit.add(element);
    }
    return lit;
  }

  #applyLit(lit: Set<Element>, focus: readonly Element[]): void {
    for (const element of this.#plan.dimmable) {
      element.classList.toggle("anim-lit", lit.has(element));
    }
    for (const element of this.#svg.querySelectorAll(".anim-focus")) {
      element.classList.remove("anim-focus");
    }
    for (const element of focus) element.classList.add("anim-focus");
  }

  #show(index: number, animate: boolean): void {
    const step = this.#plan.steps[index];
    if (!step) return;
    this.#cancelFlow();
    this.#index = index;
    this.#svg.classList.add("is-animating");
    const after = this.#litUpTo(index);
    const travelling = animate && step.motion !== undefined && !reducedMotion();
    if (travelling) {
      // Light where the flow starts; the edge, its label and the target
      // appear once the flow has reached the end.
      const start = this.#litUpTo(index - 1);
      for (const element of step.revealFirst ?? []) start.add(element);
      this.#applyLit(start, []);
      this.#drawFlow(step, () => this.#applyLit(after, step.focus));
    } else {
      this.#applyLit(after, step.focus);
    }

    const last = this.#plan.steps.length - 1;
    this.#badge.hidden = index === last;
    this.#badge.textContent = String(index + 1);
    this.#text.textContent = step.caption;
    this.#setProgress(index);
    this.#first.disabled = false;
    this.#prev.disabled = false;
    this.#next.disabled = index === last;
    this.#bringIntoView(step.pulse);
  }

  // --- playback ------------------------------------------------------------

  #toggle(): void {
    if (this.#playing) {
      this.#pause();
      return;
    }
    this.#playing = true;
    setIcon(this.#play, "pause", "暫停");
    const last = this.#plan.steps.length - 1;
    const start = this.#index < 0 || this.#index >= last ? 0 : this.#index + 1;
    this.#show(start, true);
    this.#schedule();
  }

  #pause(): void {
    this.#playing = false;
    window.clearTimeout(this.#timer);
    setIcon(this.#play, "play", this.#index >= 0 ? "繼續播放" : "播放流程");
  }

  #stepDuration(step: DiagramStep): number {
    const travel = step.motion && !reducedMotion() ? this.#travelTime() : 0;
    const reading = Math.min(
      4200,
      Math.max(1300, 700 + step.caption.length * 60),
    );
    return travel + reading / this.#speed;
  }

  #schedule(): void {
    window.clearTimeout(this.#timer);
    const step = this.#plan.steps[this.#index];
    if (!step) return;
    this.#timer = window.setTimeout(() => {
      if (!this.#playing) return;
      const last = this.#plan.steps.length - 1;
      if (this.#index >= last) {
        this.#pause();
        setIcon(this.#play, "play", "再播一次");
        return;
      }
      this.#show(this.#index + 1, true);
      this.#schedule();
    }, this.#stepDuration(step));
  }

  // --- flow ----------------------------------------------------------------

  #travelTime(): number {
    return (MOTION.slow + 160) / this.#speed;
  }

  #cancelFlow(): void {
    this.#flowToken += 1;
    for (const cleanup of this.#cleanups) cleanup();
    this.#cleanups = [];
  }

  /** Flows dots (and the chip) along the step's route, then calls `done`. */
  #drawFlow(step: DiagramStep, done: () => void): void {
    const source = step.motion?.element;
    const route = routeOf(step);
    if (!source || !route) {
      done();
      return;
    }
    // The layer is the SVG's last child so the chip paints above labels and
    // nodes; a matrix maps it into the edge's own coordinates.
    const layer = svgEl("g", "anim-layer");
    // The caption already says what the chip shows; keep it out of the
    // accessibility tree.
    layer.setAttribute("aria-hidden", "true");
    this.#svg.append(layer);
    const toEdge = layer
      .getCTM()
      ?.inverse()
      .multiply(source.getCTM() ?? new DOMMatrix());
    if (toEdge) {
      layer.transform.baseVal.initialize(
        this.#svg.createSVGTransformFromMatrix(toEdge),
      );
    }
    const flow = svgEl("path", "anim-flow");
    flow.setAttribute("d", route);
    layer.append(flow);

    const travel = this.#travelTime();
    const token = this.#flowToken;
    let fade: JSAnimation | undefined;
    const timeline = createTimeline({
      onComplete: () => {
        if (token !== this.#flowToken) return;
        done();
        fade = animate(layer, {
          opacity: 0,
          duration: MOTION.fast,
          ease: ENTER,
          onComplete: () => layer.remove(),
        });
        this.#pop(step.pulse);
      },
    });
    this.#cleanups.push(() => {
      timeline.cancel();
      fade?.cancel();
      layer.remove();
    });

    timeline.add(
      flow,
      { opacity: [0, 1], duration: MOTION.fast, ease: ENTER },
      0,
    );
    // The dots march at a constant pace; an eased march would stutter.
    timeline.add(
      flow,
      { strokeDashoffset: [0, -42], duration: travel, ease: "linear" },
      0,
    );
    if (step.chip) {
      const chip = this.#chip(step.chip);
      layer.append(chip);
      const path = animeSvg.createMotionPath(flow);
      timeline.add(
        chip,
        {
          translateX: path.translateX,
          translateY: path.translateY,
          duration: travel,
          ease: MOVE,
        },
        0,
      );
      timeline.add(
        chip,
        { opacity: [0, 1], duration: MOTION.fast, ease: ENTER },
        0,
      );
      timeline.add(
        chip,
        { opacity: [1, 0], duration: MOTION.fast, ease: ENTER },
        Math.max(0, travel - MOTION.fast),
      );
    }
  }

  /** A pill with the edge's text, centred on its own origin. */
  #chip(text: string): SVGGElement {
    const chip = svgEl("g", "anim-chip");
    chip.style.opacity = "0";
    const pill = svgEl("rect", "");
    const label = svgEl("text", "");
    label.textContent = text;
    chip.append(pill, label);
    // Measure inside the document so the text has a length.
    this.#svg.append(chip);
    const width = label.getComputedTextLength() + 16;
    chip.remove();
    pill.setAttribute("x", String(-width / 2));
    pill.setAttribute("y", "-10");
    pill.setAttribute("width", String(width));
    pill.setAttribute("height", "20");
    pill.setAttribute("rx", "10");
    return chip;
  }

  /** A slight 0.96 → 1 scale on arrival, without disturbing its position. */
  #pop(target: Element | undefined): void {
    if (!target || reducedMotion()) return;
    const base = target.getAttribute("transform");
    if (base?.startsWith("translate")) {
      // Mermaid positions nodes with this attribute; a CSS transform would
      // replace it, so the scale is appended to the attribute instead.
      const state = { scale: 0.96 };
      const pop = animate(state, {
        scale: 1,
        duration: MOTION.base,
        ease: ENTER,
        onUpdate: () =>
          target.setAttribute("transform", `${base} scale(${state.scale})`),
        onComplete: () => target.setAttribute("transform", base),
      });
      this.#cleanups.push(() => {
        pop.cancel();
        target.setAttribute("transform", base);
      });
      return;
    }
    if (base || !(target instanceof SVGGraphicsElement)) return;
    target.style.transformBox = "fill-box";
    target.style.transformOrigin = "center";
    const pop = animate(target, {
      scale: [0.96, 1],
      duration: MOTION.base,
      ease: ENTER,
    });
    this.#cleanups.push(() => pop.revert());
  }
}
