// The animation player: turns a Scene into an interactive, step-by-step
// walkthrough with playback controls, quizzes and editable inputs.

import { glass } from "#glass";
import { highlightLines } from "../../highlight.ts";
import { MOTION, setIcon, speedTabs, transport, withoutMotion } from "../ui.ts";
import {
  createPanels,
  el,
  formatNote,
  type PanelElements,
  panelsUsed,
  reducedMotion,
  renderPanels,
} from "./render.ts";
import { defaultInputs, resolveScene, toSnapshots } from "./snapshots.ts";
import {
  type InputValues,
  type Question,
  type Scene,
  SceneInputError,
  type Snapshot,
  type Step,
} from "./types.ts";

type QuizRecord = { chosen: number };

export class Player {
  readonly #scene: Scene;
  readonly #root: HTMLElement;
  readonly #autoplayDemo: boolean;

  #snapshots: Snapshot[] = [];
  #index = 0;
  #speed = 1;
  #timer: number | undefined;
  #playing = false;
  #answers = new Map<number, QuizRecord>();
  #panels: PanelElements = new Map();
  #code: string[] = [];
  /** The width the fixed height was last measured at; -1 means never. */
  #measuredWidth = -1;
  #fontTimer: number | undefined;

  readonly #codeList = el("ol", "code-lines");
  readonly #codeBox = el("div", "player-code");
  readonly #panelBox = el("div", "player-panels");
  readonly #body = el("div", "player-body");
  readonly #note = el("div", "player-note");
  // The quiz is a drawer: the outer box animates its height, the body holds
  // the question.
  readonly #quiz = el("div", "player-quiz");
  readonly #quizBody = el("div", "quiz-body");
  readonly #counter = el("span", "player-counter");
  readonly #range = glass.slider({
    label: "跳到第幾步",
    min: 0,
    max: 0,
    value: 0,
    onChange: (step) => this.#go(step, true),
  });
  readonly #transport = transport({
    first: { icon: "first", label: "回到第一步" },
    prev: { icon: "prev", label: "上一步" },
    play: { icon: "play", label: "播放" },
    next: { icon: "next", label: "下一步" },
    last: { icon: "last", label: "跳到最後一步" },
  });
  readonly #playButton = this.#transport.items.play;
  readonly #cursor = Object.assign(el("li", "code-cursor"), {
    ariaHidden: "true",
  });
  readonly #prevButton = this.#transport.items.prev;
  readonly #nextButton = this.#transport.items.next;
  readonly #firstButton = this.#transport.items.first;
  readonly #lastButton = this.#transport.items.last;
  readonly #error = el("p", "player-error");

  constructor(
    root: HTMLElement,
    scene: Scene,
    options: { autoplay?: boolean } = {},
  ) {
    this.#root = root;
    this.#scene = scene;
    this.#autoplayDemo = options.autoplay === true;
    this.#build();
    this.#load(defaultInputs(scene));
    this.#watchSize();
    if (this.#autoplayDemo) this.#watchVisibility();
  }

  #build(): void {
    const root = this.#root;
    root.classList.add("player");
    root.tabIndex = -1;
    root.replaceChildren();

    const head = el("div", "player-head");
    head.append(
      el("p", "player-title", this.#scene.title),
      el("p", "player-summary", this.#scene.summary),
    );
    root.append(head);

    if (this.#scene.inputs && this.#scene.inputs.length > 0) {
      root.append(this.#buildInputs());
    }

    this.#codeBox.append(this.#codeList);
    const body = this.#body;
    body.append(this.#codeBox, this.#panelBox);
    this.#note.setAttribute("aria-live", "polite");
    const quizClip = el("div", "quiz-clip");
    quizClip.append(this.#quizBody);
    this.#quiz.append(quizClip);
    this.#quiz.inert = true;

    const controls = el("div", "player-controls");
    const speed = speedTabs((value) => {
      this.#speed = value;
      if (this.#playing) this.#schedule();
    });
    controls.append(
      this.#transport.host,
      this.#range.host,
      this.#counter,
      speed.host,
    );

    root.append(body, this.#note, this.#quiz, controls);

    this.#firstButton.addEventListener("click", () => this.#go(0, true));
    this.#prevButton.addEventListener("click", () =>
      this.#go(this.#index - 1, true),
    );
    this.#nextButton.addEventListener("click", () =>
      this.#go(this.#index + 1, true),
    );
    this.#lastButton.addEventListener("click", () =>
      this.#go(this.#snapshots.length - 1, true),
    );
    this.#playButton.addEventListener("click", () => this.#toggle());
    root.addEventListener("keydown", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type === "text") return;
      // The step slider and the speed tabs answer the arrow keys themselves.
      if (target instanceof Element && target.closest(".lg-slider, .lg-tabs")) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        this.#go(this.#index + 1, true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.#go(this.#index - 1, true);
      }
    });
  }

  #buildInputs(): HTMLFormElement {
    const form = el("form", "player-inputs");
    for (const input of this.#scene.inputs ?? []) {
      const label = el("label", "player-input");
      const caption = el("span", "player-input-label", input.label);
      const field = glass.input({ name: input.name, value: input.value });
      label.append(caption, field);
      if (input.hint) label.append(el("span", "player-input-hint", input.hint));
      form.append(label);
    }
    const submit = glass.button({
      label: "用這些值重新執行",
      type: "submit",
      material: "tinted",
      className: "lg-accent",
    });
    form.append(submit.host, this.#error);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const values: InputValues = {};
      for (const input of this.#scene.inputs ?? []) {
        const field = form.elements.namedItem(input.name);
        values[input.name] =
          field instanceof HTMLInputElement ? field.value : input.value;
      }
      this.#load(values);
    });
    return form;
  }

  #load(values: InputValues): void {
    let steps: Step[];
    let code: string;
    try {
      ({ code, steps } = resolveScene(this.#scene, values));
    } catch (error) {
      if (error instanceof SceneInputError) {
        this.#error.textContent = error.message;
        return;
      }
      throw error;
    }
    if (steps.length === 0) {
      this.#error.textContent = "這組輸入沒有可以播放的步驟。";
      return;
    }
    this.#error.textContent = "";
    this.#pause();
    this.#answers.clear();
    this.#snapshots = toSnapshots(steps);
    this.#renderCode(code);
    this.#panels = createPanels(this.#panelBox, panelsUsed(this.#snapshots));
    this.#range.max = this.#snapshots.length - 1;
    this.#index = 0;
    this.#show();
    // The first measurement comes from #watchSize, once the size is known.
    if (this.#measuredWidth > 0) this.#reserve();
  }

  /**
   * Gives the player one fixed height: enough for its tallest step. Without
   * it the card grows and shrinks from step to step and pushes the rest of
   * the page up and down.
   */
  #reserve(): void {
    const root = this.#root;
    // Hidden (for example inside a closed <details>): measured when shown.
    if (root.clientWidth === 0 || this.#snapshots.length === 0) return;
    const heightOf = (node: HTMLElement): number =>
      node.getBoundingClientRect().height;

    withoutMotion(() => {
      root.style.minHeight = "";
      this.#note.style.minHeight = "";
      for (const node of this.#panelBox.querySelectorAll("[data-leaving]")) {
        node.remove();
      }
      let tallestNote = 0;
      let tallestRest = 0;
      for (const snapshot of this.#snapshots) {
        this.#note.innerHTML = formatNote(snapshot.note);
        renderPanels(this.#panels, snapshot);
        let quiz = 0;
        if (snapshot.question) {
          // An answered question also shows its explanation.
          this.#fillQuiz(snapshot.question, undefined);
          quiz = heightOf(this.#quizBody);
          this.#fillQuiz(snapshot.question, {
            chosen: snapshot.question.answer,
          });
          quiz = Math.max(quiz, heightOf(this.#quizBody));
        }
        tallestNote = Math.max(tallestNote, heightOf(this.#note));
        tallestRest = Math.max(tallestRest, heightOf(this.#body) + quiz);
      }
      this.#note.style.minHeight = `${Math.ceil(tallestNote)}px`;
      // Everything that is neither the body nor the quiz drawer.
      const fixedParts =
        heightOf(root) - heightOf(this.#body) - heightOf(this.#quiz);
      root.style.minHeight = `${Math.ceil(fixedParts + tallestRest)}px`;
      // Draw the current step again.
      this.#show();
    });
  }

  /** Text wraps differently at another width or once a web font arrives. */
  #watchSize(): void {
    new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width === this.#measuredWidth) return;
      this.#measuredWidth = width;
      this.#reserve();
    }).observe(this.#root);
    document.fonts.addEventListener("loadingdone", () => {
      window.clearTimeout(this.#fontTimer);
      this.#fontTimer = window.setTimeout(() => this.#reserve(), 120);
    });
  }

  #renderCode(code: string): void {
    this.#code = highlightLines(code, this.#scene.language ?? "ts");
    this.#codeList.replaceChildren(
      this.#cursor,
      ...this.#code.map((html) => {
        const line = el("li", "code-line");
        line.innerHTML = html.length > 0 ? html : " ";
        return line;
      }),
    );
    this.#cursor.classList.add("is-hidden");
  }

  /** Slides the highlight bar to cover the active lines. */
  #moveCursor(lines: HTMLElement[]): void {
    const first = lines[0];
    const last = lines.at(-1);
    if (!first || !last) {
      this.#cursor.classList.add("is-hidden");
      return;
    }
    const top = first.offsetTop;
    const height = last.offsetTop + last.offsetHeight - top;
    const wasHidden = this.#cursor.classList.contains("is-hidden");
    // The first appearance should not slide in from the top of the list.
    this.#cursor.classList.toggle("no-slide", wasHidden);
    this.#cursor.style.transform = `translateY(${top}px)`;
    this.#cursor.style.height = `${height}px`;
    this.#cursor.classList.remove("is-hidden");
  }

  #go(index: number, byUser: boolean): void {
    const clamped = Math.max(0, Math.min(this.#snapshots.length - 1, index));
    if (byUser) this.#pause();
    if (clamped === this.#index && byUser) return;
    this.#index = clamped;
    this.#show();
  }

  #show(): void {
    const snapshot = this.#snapshots[this.#index];
    if (!snapshot) return;
    const active = new Set(
      snapshot.line === null
        ? []
        : Array.isArray(snapshot.line)
          ? snapshot.line
          : [snapshot.line],
    );
    const lines = Array.from(
      this.#codeList.querySelectorAll<HTMLElement>(".code-line"),
    );
    const activeLines = lines.filter((node, index) => {
      const isActive = active.has(index + 1);
      node.classList.toggle("is-active", isActive);
      return isActive;
    });
    this.#moveCursor(activeLines);
    const firstActive = activeLines[0];
    if (firstActive) this.#scrollCode(firstActive);

    const note = formatNote(snapshot.note);
    if (this.#note.innerHTML !== note) {
      this.#note.innerHTML = note;
      if (!reducedMotion()) {
        this.#note.animate(
          [
            { opacity: 0, transform: "translateY(4px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: MOTION.base, easing: MOTION.enter },
        );
      }
    }
    renderPanels(this.#panels, snapshot);
    this.#renderQuiz(snapshot);

    const total = this.#snapshots.length;
    this.#range.value = this.#index;
    this.#counter.textContent = `第 ${this.#index + 1} / ${total} 步`;
    this.#prevButton.disabled = this.#index === 0;
    this.#firstButton.disabled = this.#index === 0;
    this.#nextButton.disabled = this.#index === total - 1;
    this.#lastButton.disabled = this.#index === total - 1;
  }

  #scrollCode(line: HTMLElement): void {
    const box = this.#codeBox;
    if (box.scrollHeight <= box.clientHeight) return;
    const boxRect = box.getBoundingClientRect();
    const lineRect = line.getBoundingClientRect();
    const margin = lineRect.height * 2;
    if (
      lineRect.top >= boxRect.top + margin &&
      lineRect.bottom <= boxRect.bottom - margin
    )
      return;
    const top =
      lineRect.top - boxRect.top + box.scrollTop - box.clientHeight / 3;
    box.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }

  #renderQuiz(snapshot: Snapshot): void {
    const question = snapshot.question;
    if (!question) {
      // Keep the old question in place while the drawer slides shut.
      this.#quiz.classList.remove("is-open");
      this.#quiz.inert = true;
      return;
    }
    if (this.#playing) this.#pause();
    this.#fillQuiz(question, this.#answers.get(this.#index));
    this.#quiz.classList.add("is-open");
    this.#quiz.inert = false;
  }

  #fillQuiz(question: Question, record: QuizRecord | undefined): void {
    const prompt = el("p", "quiz-prompt");
    prompt.innerHTML = `先猜猜看：${formatNote(question.prompt)}`;
    const choices = el("div", "quiz-choices");
    question.choices.forEach((choice, index) => {
      const button = el("button", "quiz-choice");
      button.type = "button";
      button.innerHTML = formatNote(choice);
      if (record) {
        button.disabled = true;
        if (index === question.answer) button.dataset.result = "correct";
        else if (index === record.chosen) button.dataset.result = "wrong";
      }
      button.addEventListener("click", () => {
        this.#answers.set(this.#index, { chosen: index });
        this.#fillQuiz(question, this.#answers.get(this.#index));
      });
      choices.append(button);
    });
    this.#quizBody.replaceChildren(prompt, choices);
    if (record) {
      const verdict = record.chosen === question.answer ? "答對了。" : "不對。";
      const explain = el("p", "quiz-explain");
      explain.innerHTML = `${verdict}${formatNote(question.explain)}`;
      this.#quizBody.append(explain);
    } else {
      this.#quizBody.append(
        el("p", "quiz-hint", "選一個答案，或直接按「下一步」看結果。"),
      );
    }
  }

  #toggle(): void {
    if (this.#playing) {
      this.#pause();
      return;
    }
    if (this.#index >= this.#snapshots.length - 1) {
      this.#index = 0;
      this.#show();
    }
    this.#playing = true;
    setIcon(this.#playButton, "pause", "暫停");
    this.#schedule();
  }

  #pause(): void {
    this.#playing = false;
    window.clearTimeout(this.#timer);
    setIcon(this.#playButton, "play", "播放");
  }

  #delay(): number {
    const note = this.#snapshots[this.#index]?.note ?? "";
    const reading = Math.min(5200, Math.max(1700, 900 + note.length * 55));
    return reading / this.#speed;
  }

  #schedule(): void {
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      if (!this.#playing) return;
      if (this.#index >= this.#snapshots.length - 1) {
        if (this.#autoplayDemo) {
          this.#index = 0;
          this.#show();
          this.#schedule();
        } else {
          this.#pause();
        }
        return;
      }
      this.#index += 1;
      this.#show();
      if (this.#playing) this.#schedule();
    }, this.#delay());
  }

  #watchVisibility(): void {
    if (reducedMotion()) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // The ratio, not isIntersecting: that is true from the first pixel.
          const inView = entry.intersectionRatio >= 0.5;
          if (inView && !this.#playing) this.#toggle();
          if (!inView && this.#playing) this.#pause();
        }
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(this.#root);
  }
}
