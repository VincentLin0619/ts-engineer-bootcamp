// Reading enhancements: one-click code copy, horizontal overflow cues, and
// sidebar table-of-contents scrollspy.

export type HeadingPosition = {
  id: string;
  top: number;
};

/** Joins rendered code lines back into exact source text, keeping blank lines. */
export function extractCodeText(lines: readonly string[]): string {
  return lines.join("\n");
}

/** Decodes a `#fragment` safely, falling back to the raw string on malformed `%`. */
export function safeDecodeFragment(href: string): string {
  const raw = href.startsWith("#") ? href.slice(1) : href;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** True only after scrolling down and reaching within 4px of the page bottom. */
export function isScrolledToBottom(
  scrollY: number,
  viewportHeight: number,
  scrollHeight: number,
): boolean {
  return scrollY > 0 && viewportHeight + scrollY >= scrollHeight - 4;
}

/**
 * Picks the section heading that owns the current viewport position.
 * Falls back to the first heading near the top and locks to the last heading
 * once the reader reaches the bottom of the page.
 */
export function pickActiveHeadingId(
  headings: readonly HeadingPosition[],
  threshold: number,
  atBottom: boolean,
): string | undefined {
  if (headings.length === 0) return undefined;
  if (atBottom) return headings.at(-1)?.id;
  let active = headings[0]?.id;
  for (const heading of headings) {
    if (heading.top <= threshold) {
      active = heading.id;
    } else {
      break;
    }
  }
  return active;
}

function codeTextOf(code: Element): string {
  const lines = code.querySelectorAll(".codeblock-line");
  if (lines.length === 0) return code.textContent ?? "";
  return extractCodeText(Array.from(lines, (line) => line.textContent ?? ""));
}

const COPY_RESET_MS = 1800;

function updateOverflow(scrollBox: HTMLElement): void {
  const pre = scrollBox.querySelector<HTMLElement>("pre");
  if (!pre) return;
  const maxScroll = pre.scrollWidth - pre.clientWidth;
  const hasOverflow = maxScroll > 2;
  const left = hasOverflow && pre.scrollLeft > 2;
  const right = hasOverflow && pre.scrollLeft < maxScroll - 2;
  scrollBox.toggleAttribute("data-overflow-left", left);
  scrollBox.toggleAttribute("data-overflow-right", right);
}

/** Wires copy buttons and scroll-overflow shadows on every lesson code block. */
export function setupCodeBlocks(root: ParentNode = document): void {
  const timers = new WeakMap<HTMLButtonElement, number>();
  const observer =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver((entries) => {
          for (const entry of entries) {
            const box = entry.target.closest<HTMLElement>(".codeblock-scroll");
            if (box) updateOverflow(box);
          }
        })
      : undefined;

  for (const block of root.querySelectorAll<HTMLElement>(".codeblock")) {
    const button = block.querySelector<HTMLButtonElement>(".codeblock-copy");
    const code = block.querySelector("pre > code");
    if (button && code) {
      const label = button.querySelector<HTMLElement>(".codeblock-copy-label");
      button.addEventListener("click", () => {
        const text = codeTextOf(code);

        const finish = (
          state: "copied" | "error",
          textLabel: string,
          ariaLabel: string,
        ): void => {
          const existing = timers.get(button);
          if (existing !== undefined) window.clearTimeout(existing);
          button.dataset.state = state;
          button.setAttribute("aria-label", ariaLabel);
          if (label) label.textContent = textLabel;
          const timer = window.setTimeout(() => {
            delete button.dataset.state;
            button.setAttribute("aria-label", "複製程式碼");
            if (label) label.textContent = "複製";
          }, COPY_RESET_MS);
          timers.set(button, timer);
        };

        if (!navigator.clipboard?.writeText) {
          finish("error", "複製失敗", "複製程式碼失敗");
          return;
        }
        void navigator.clipboard
          .writeText(text)
          .then(() => finish("copied", "已複製", "已複製程式碼"))
          .catch(() => finish("error", "複製失敗", "複製程式碼失敗"));
      });
    }

    const scrollBox = block.querySelector<HTMLElement>(".codeblock-scroll");
    const pre = scrollBox?.querySelector<HTMLElement>("pre");
    if (scrollBox && pre) {
      updateOverflow(scrollBox);
      pre.addEventListener("scroll", () => updateOverflow(scrollBox), {
        passive: true,
      });
      observer?.observe(pre);
    }
  }
}

/** Highlights the current lesson section in the sticky sidebar TOC as you scroll. */
export function setupTocSpy(): void {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.toc-sections a[href^="#"]'),
  );
  if (links.length === 0) return;

  const pairs = links
    .map((link) => {
      const href = link.getAttribute("href") ?? "";
      const raw = href.startsWith("#") ? href.slice(1) : href;
      const decoded = safeDecodeFragment(href);
      const target =
        (decoded ? document.getElementById(decoded) : null) ??
        (raw ? document.getElementById(raw) : null);
      return target ? { id: target.id, link, target } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  if (pairs.length === 0) return;

  let currentId: string | undefined;
  let scheduled = false;

  const sync = (): void => {
    scheduled = false;
    const header = document.querySelector<HTMLElement>(".site-header");
    const threshold = (header?.getBoundingClientRect().height ?? 60) + 40;
    const atBottom = isScrolledToBottom(
      window.scrollY,
      window.innerHeight,
      document.documentElement.scrollHeight,
    );
    const positions = pairs.map(({ id, target }) => ({
      id,
      top: target.getBoundingClientRect().top,
    }));
    const nextId = pickActiveHeadingId(positions, threshold, atBottom);
    if (!nextId || nextId === currentId) return;
    currentId = nextId;
    for (const { id, link } of pairs) {
      const active = id === nextId;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  };

  const schedule = (): void => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(sync);
  };

  sync();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}
