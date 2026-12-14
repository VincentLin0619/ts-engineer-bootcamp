// Browser entry point: theme switch, Mermaid diagrams, self-check lists,
// course progress, the animation players and the story illustrations.

import { glass } from "#glass";
import {
  attachDiagramAnimators,
  detachDiagramAnimators,
} from "./diagram/animator.ts";
import { decorateDiagram, ensureIconSprite } from "./diagram/decorate.ts";
import {
  type MermaidParser,
  type Prepared,
  prepareDiagram,
} from "./diagram/prepare.ts";
import { Player } from "./player/engine.ts";
import { sceneLoaders } from "./player/scenes/registry.generated.ts";
import { setupCodeBlocks, setupTocSpy } from "./reading.ts";
import { readStore, writeStore } from "./store.ts";
import { storyLoaders } from "./story/scenes/registry.generated.ts";
import { findPracticeSpot } from "./study/anchor.ts";

const MERMAID_URL =
  "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs";

// --- theme -----------------------------------------------------------------

type Theme = "light" | "dark";

function currentTheme(): Theme {
  const forced = document.documentElement.dataset.theme;
  if (forced === "light" || forced === "dark") return forced;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** The theme switch: on is the dark theme. */
function setupThemeToggle(onChange: () => void): void {
  const placeholder = document.querySelector<HTMLButtonElement>(
    "[data-theme-toggle]",
  );
  if (!placeholder) return;
  const control = glass.toggle({
    label: "深色模式",
    checked: currentTheme() === "dark",
    onChange: (dark) => {
      const next: Theme = dark ? "dark" : "light";
      const apply = (): void => {
        document.documentElement.dataset.theme = next;
        writeStore("theme", next);
        onChange();
      };
      revealTheme(control.element, apply);
    },
  });
  placeholder.replaceWith(control.host);
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (event) => {
      // <html> always names the theme in use (templates.ts); without a
      // choice of the viewer's own it follows the system.
      const stored = readStore("theme");
      if (stored !== "light" && stored !== "dark") {
        document.documentElement.dataset.theme = event.matches
          ? "dark"
          : "light";
      }
      control.checked = currentTheme() === "dark";
      onChange();
    });
}

// --- glass controls --------------------------------------------------------

/**
 * The buttons written in the page's HTML become glass buttons. This runs
 * before any listener is added to them.
 */
function upgradeButtons(): void {
  const pages = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      ".site-nav > a:not(.icon-link)",
    ),
  );
  if (pages.length > 0) glass.links(pages, "主要頁面");
  for (const icon of document.querySelectorAll<HTMLAnchorElement>(
    ".site-nav a.icon-link",
  )) {
    glass.upgrade(icon, { size: "sm" });
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    "a.text-link",
  )) {
    glass.upgrade(link, { size: "sm" });
  }
  const contents =
    document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  if (contents) {
    glass.upgrade(contents, { className: "lg-nav-toggle" });
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>(".pager a")) {
    glass.card(link);
  }
  for (const details of document.querySelectorAll<HTMLDetailsElement>(
    "main details",
  )) {
    glass.disclosure(details);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    ".hero-actions .button",
  )) {
    const ghost = link.classList.contains("button-ghost");
    glass.upgrade(link, {
      size: "lg",
      material: ghost ? "clear" : "tinted",
      className: ghost ? "" : "lg-accent",
    });
  }
}

/** Glass checkboxes in front of the native ones, once their state is read. */
function upgradeCheckboxes(): void {
  for (const box of document.querySelectorAll<HTMLInputElement>(
    "input[data-progress]",
  )) {
    glass.checkbox(box, "md");
  }
  for (const box of document.querySelectorAll<HTMLInputElement>(
    "input.task-list-item-checkbox",
  )) {
    glass.checkbox(box, "sm");
  }
}

/**
 * Changes the theme with the new colours spreading out from the button.
 * Browsers without view transitions, and viewers who asked for less
 * motion, get the plain switch.
 */
function revealTheme(button: HTMLElement, apply: () => void): void {
  const root = document.documentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof document.startViewTransition !== "function" || still) {
    apply();
    return;
  }
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  // The class turns off the page-to-page transition parts for this one.
  root.classList.add("theme-switching");
  const transition = document.startViewTransition(apply);
  void transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 560,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      // The transition was skipped; the theme has changed all the same.
    });
  void transition.finished.finally(() =>
    root.classList.remove("theme-switching"),
  );
}

// --- mermaid ---------------------------------------------------------------

type MermaidApi = MermaidParser & {
  initialize(config: Record<string, unknown>): void;
  run(options: { nodes: HTMLElement[] }): Promise<void>;
};

let mermaidPromise: Promise<MermaidApi> | undefined;

function loadMermaid(): Promise<MermaidApi> {
  const url = MERMAID_URL;
  mermaidPromise ??= import(/* @vite-ignore */ url).then(
    (module: { default: MermaidApi }) => module.default,
  );
  return mermaidPromise;
}

function mermaidTheme(): Record<string, unknown> {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string): string => css.getPropertyValue(name).trim();
  return {
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    fontFamily: read("--font-text"),
    themeVariables: {
      darkMode: currentTheme() === "dark",
      background: read("--surface"),
      primaryColor: read("--surface"),
      primaryTextColor: read("--text"),
      primaryBorderColor: read("--line"),
      secondaryColor: read("--overlay"),
      tertiaryColor: read("--bg"),
      lineColor: read("--muted"),
      textColor: read("--text"),
      mainBkg: read("--surface"),
      clusterBkg: read("--bg"),
      clusterBorder: read("--line"),
      edgeLabelBackground: read("--bg"),
      noteBkgColor: read("--overlay"),
      noteTextColor: read("--text"),
      actorBkg: read("--surface"),
      actorBorder: read("--line"),
      actorTextColor: read("--text"),
      signalColor: read("--text"),
      signalTextColor: read("--text"),
      fontSize: "16px",
    },
    // Roomier boxes, closer together: the words get the space, not the gaps.
    flowchart: { nodeSpacing: 38, rankSpacing: 46, padding: 16 },
    sequence: { actorFontSize: 16, messageFontSize: 15, noteFontSize: 15 },
  };
}

/** The smallest a diagram is drawn, as a share of its natural size. */
const SMALLEST_SCALE = { wide: 0.78, phone: 0.78 };
/** A small diagram may be drawn a little larger than its natural size. */
const LARGEST_SCALE = 1.15;

/**
 * Sets how large a rendered diagram is drawn. Mermaid would squeeze a wide
 * diagram into the card until its words are too small to read; instead the
 * drawing keeps a readable size and its box scrolls sideways.
 */
function fitDiagram(pre: HTMLElement): void {
  const svg = pre.querySelector("svg");
  const box = pre.closest<HTMLElement>(".diagram-scroll");
  if (!svg || !box) return;
  const natural = svg.viewBox.baseVal.width;
  if (!natural) return;
  const style = getComputedStyle(box);
  const room =
    box.clientWidth -
    Number.parseFloat(style.paddingLeft) -
    Number.parseFloat(style.paddingRight);
  if (room <= 0) return;
  const smallest = window.matchMedia("(max-width: 40rem)").matches
    ? SMALLEST_SCALE.phone
    : SMALLEST_SCALE.wide;
  const scale = Math.min(LARGEST_SCALE, Math.max(smallest, room / natural));
  svg.style.maxWidth = "none";
  svg.style.width = `${Math.round(natural * scale)}px`;
  svg.style.height = "auto";
}

/** Refits a diagram when its card changes width. */
const diagramSizes = new ResizeObserver((entries) => {
  for (const entry of entries) {
    const pre = entry.target.querySelector<HTMLElement>("pre.mermaid");
    if (pre) fitDiagram(pre);
  }
});

/**
 * A diagram folded under the story illustration that replaced it. It is
 * drawn when it is opened: drawn while hidden, it would be measured at
 * zero size and lose its step controls.
 */
function isFolded(node: Element): boolean {
  return node.closest("details.diagram-alt:not([open])") !== null;
}

async function startMermaid(nodes: HTMLElement[]): Promise<MermaidApi | null> {
  try {
    const mermaid = await loadMermaid();
    // Initialise first: the parser used by prepareDiagram reads the config.
    mermaid.initialize(mermaidTheme());
    ensureIconSprite(document);
    return mermaid;
  } catch {
    // Mermaid itself did not load: every diagram stays as its source.
    for (const node of nodes) node.classList.add("mermaid-failed");
    return null;
  }
}

async function drawDiagram(
  mermaid: MermaidApi,
  node: HTMLElement,
): Promise<void> {
  const source = node.dataset.src ?? node.textContent ?? "";
  node.classList.remove("mermaid-failed");
  node.removeAttribute("data-processed");
  try {
    const ready = await prepareDiagram(mermaid, source);
    node.textContent = ready.source;
    await mermaid.run({ nodes: [node] });
    const svg = node.querySelector("svg");
    if (svg) decorate(svg, ready);
    fitDiagram(node);
    const box = node.closest(".diagram-scroll");
    if (box) diagramSizes.observe(box);
  } catch {
    // Show the source as written, not Mermaid's error picture.
    node.textContent = source;
    node.classList.add("mermaid-failed");
  }
}

async function renderDiagrams(): Promise<void> {
  watchFoldedDiagrams();
  const nodes = Array.from(
    document.querySelectorAll<HTMLElement>("pre.mermaid"),
  ).filter((node) => !isFolded(node));
  if (nodes.length === 0) return;
  // The SVGs below are about to be replaced; stop their playback first.
  detachDiagramAnimators();
  const mermaid = await startMermaid(nodes);
  if (!mermaid) return;
  // One diagram at a time, so a broken one cannot take the others down.
  for (const node of nodes) await drawDiagram(mermaid, node);
  attachDiagramAnimators();
}

/** Draws a folded diagram each time it is opened (the theme may differ). */
function watchFoldedDiagrams(): void {
  for (const fold of document.querySelectorAll<HTMLDetailsElement>(
    "details.diagram-alt",
  )) {
    if (fold.dataset.watched) continue;
    fold.dataset.watched = "1";
    fold.addEventListener("toggle", () => {
      if (!fold.open) return;
      void (async () => {
        const nodes = Array.from(
          fold.querySelectorAll<HTMLElement>("pre.mermaid"),
        );
        const mermaid = await startMermaid(nodes);
        if (!mermaid) return;
        for (const node of nodes) await drawDiagram(mermaid, node);
        attachDiagramAnimators(fold);
      })();
    });
  }
}

/** Icons are decoration: if adding them fails, the plain diagram stays. */
function decorate(svg: SVGSVGElement, ready: Prepared): void {
  if (!ready.kind) return;
  try {
    decorateDiagram(svg, ready.kind, ready.icons);
  } catch {
    // Keep the diagram Mermaid drew.
  }
}

// --- self-check lists and progress ------------------------------------------

function setupChecklists(): void {
  const page = document.body.dataset.page ?? "";
  for (const box of document.querySelectorAll<HTMLInputElement>(
    "input[data-check]",
  )) {
    const key = `check:${page}:${box.dataset.check}`;
    box.checked = readStore(key) === "1";
    box.addEventListener("change", () =>
      writeStore(key, box.checked ? "1" : null),
    );
  }
  for (const box of document.querySelectorAll<HTMLInputElement>(
    "input[data-progress]",
  )) {
    const key = `done:${box.dataset.progress}`;
    box.checked = readStore(key) === "1";
    box.addEventListener("change", () => {
      writeStore(key, box.checked ? "1" : null);
      updateMeters();
    });
  }
  updateMeters();
}

// Each [data-meter] counts the finished days inside its week card, or on
// the whole page when it is not inside one. The track cells are a picture
// of the same checkboxes: one cell per day.
function updateMeters(): void {
  const done = new Set<string>();
  for (const box of document.querySelectorAll<HTMLInputElement>(
    "input[data-progress]:checked",
  )) {
    done.add(box.dataset.progress ?? "");
  }

  for (const meter of document.querySelectorAll<HTMLElement>("[data-meter]")) {
    const scope: ParentNode = meter.closest("[data-week]") ?? document;
    const boxes = scope.querySelectorAll<HTMLInputElement>(
      "input[data-progress]",
    );
    const finished = Array.from(boxes).filter((box) => box.checked).length;
    const count = meter.querySelector("[data-meter-count]");
    // Two digits, so the number keeps its width from 9 to 10.
    if (count) count.textContent = String(finished).padStart(2, "0");
  }

  // The whole-course track lists every day in order; the first one that is
  // not finished is the next lesson, and it gets the ring everywhere.
  const course = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(".status [data-track]"),
  );
  const next = course.find((cell) => !done.has(cell.dataset.track ?? ""));
  for (const cell of document.querySelectorAll<HTMLElement>("[data-track]")) {
    const slug = cell.dataset.track ?? "";
    cell.classList.toggle("is-done", done.has(slug));
    cell.classList.toggle("is-next", slug === next?.dataset.track);
  }

  const link = document.querySelector<HTMLAnchorElement>("[data-next]");
  const label = document.querySelector<HTMLElement>("[data-next-label]");
  const target = next ?? course[0];
  if (!link || !label || !target) return;
  label.textContent = next ? "下一課" : "全部完成，再看一次";
  link.href = target.href;
  link.textContent = target.dataset.title ?? "";
}

// --- pointer light ---------------------------------------------------------

// Cards marked data-spot light their border where the pointer is. The
// drawing is CSS; this only reports the pointer position to the card.
function setupSpotlight(): void {
  if (!window.matchMedia("(hover: hover)").matches) return;
  document.addEventListener(
    "pointermove",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>("[data-spot]");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    },
    { passive: true },
  );
}

// --- players ---------------------------------------------------------------

async function mountPlayers(): Promise<void> {
  const roots = document.querySelectorAll<HTMLElement>("[data-scene]");
  await Promise.all(
    Array.from(roots).map(async (root) => {
      const id = root.dataset.scene ?? "";
      const load = sceneLoaders[id];
      if (!load) {
        root.textContent = `找不到動畫「${id}」。`;
        return;
      }
      try {
        const module = await load();
        new Player(root, module.default, {
          autoplay: root.dataset.autoplay === "true",
        });
      } catch (error) {
        root.textContent = "動畫載入失敗，請重新整理頁面。";
        throw error;
      }
    }),
  );
}

// --- story illustrations --------------------------------------------------

async function mountStories(): Promise<void> {
  const roots = document.querySelectorAll<HTMLElement>("[data-story]");
  if (roots.length === 0) return;
  // The player has its own chunk: pages without an illustration skip it.
  const { StoryPlayer } = await import("./story/player.ts");
  await Promise.all(
    Array.from(roots).map(async (root) => {
      const id = root.dataset.story ?? "";
      const load = storyLoaders[id];
      if (!load) {
        root.textContent = `找不到插畫「${id}」。`;
        return;
      }
      try {
        const module = await load();
        new StoryPlayer(root, module.default, {
          sync: document.querySelector(`[data-story-sync="${id}"]`),
        });
      } catch (error) {
        root.textContent = "插畫載入失敗，請重新整理頁面。";
        throw error;
      }
    }),
  );
}

// --- mobile navigation -----------------------------------------------------

function setupNavigation(): void {
  const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const nav = document.querySelector<HTMLElement>("[data-nav]");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.dataset.open !== "true";
    nav.dataset.open = String(open);
    toggle.setAttribute("aria-expanded", String(open));
  });
}

// --- local study mode ------------------------------------------------------

declare global {
  interface Window {
    /** Injected only by the local study server (bun run study). */
    studyConfig?: { token: string };
  }
}

function setupStudyMode(): void {
  const config = window.studyConfig;
  if (config) {
    // The editor lives in its own chunk, so the public site never downloads it.
    void import("./study/editor.ts").then((module) =>
      module.startStudyMode(config.token),
    );
    return;
  }
  const spot = findPracticeSpot();
  if (!spot) return;
  // The public site cannot write files, so it says how to open the editor.
  const invite = document.createElement("aside");
  invite.className = "study-invite";
  invite.innerHTML = `<p class="study-invite-title">不用另外開編輯器：在網頁上直接寫這些練習</p>
<p>在專案根目錄執行下面這行。瀏覽器會打開你電腦上的課程網站，這一段會出現編輯器：寫的內容直接存回 <code>exercises/</code> 裡的檔案，按一下就能執行測試。</p>
<p class="study-invite-command"><code>bun run study</code></p>`;
  const copy = glass.action({
    label: "複製指令",
    pendingLabel: "複製中…",
    successLabel: "已複製",
    errorLabel: "複製失敗，請手動選取",
    onAction: () => navigator.clipboard.writeText("bun run study"),
  });
  invite.querySelector(".study-invite-command")?.append(copy);
  spot.after.after(invite);
}

upgradeButtons();
setupThemeToggle(() => void renderDiagrams());
setupNavigation();
setupSpotlight();
setupChecklists();
upgradeCheckboxes();
setupCodeBlocks();
setupTocSpy();
setupStudyMode();
void renderDiagrams();
void mountPlayers();
void mountStories();
