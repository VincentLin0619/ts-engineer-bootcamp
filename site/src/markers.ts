// Embed markers in lesson Markdown. A marker is a one-line blockquote whose
// link points at the site with `#anim-<id>` (a code animation) or
// `#story-<id>` (a story illustration):
//
//   > ▶ 動畫演示：[…](https://…/day-03/#anim-day03-count-done)
//   > ▶ 插畫：[…](https://…/day-01/#story-day01-run-vs-check)
//
// On GitHub the line is a link to the site; on the site it becomes the
// player. This works on the HTML that Bun's Markdown parser produced.

export type MarkerKind = "anim" | "story";

export type Markers = {
  html: string;
  /** Code animation ids, in page order. */
  animations: string[];
  /** Story illustration ids, in page order. */
  stories: string[];
};

// A blockquote whose paragraph starts with ▶. The inside never crosses the
// end of the blockquote, so one quote cannot swallow the next.
const QUOTE =
  /<blockquote>\s*<p>▶((?:(?!<\/blockquote>)[\s\S])*?)<\/p>\s*<\/blockquote>\n?/g;
/** A link to the site with an #anim- or #story- target. */
const TARGET = /href="[^"]*#(anim|story)-([^"]*)"/g;
const ID = /^[a-z0-9-]+$/;

const LOADING = {
  anim: "動畫載入中。沒有出現的話，請確認瀏覽器允許 JavaScript。",
  story: "插畫載入中。沒有出現的話，請確認瀏覽器允許 JavaScript。",
} as const;

/** The placeholder the browser script turns into a player. */
export function slotHtml(
  kind: MarkerKind,
  id: string,
  extraClass = "",
): string {
  const more = extraClass === "" ? "" : ` ${extraClass}`;
  if (kind === "anim") {
    return `<figure class="player-slot${more}" id="anim-${id}" data-scene="${id}"><p class="player-loading">${LOADING.anim}</p></figure>\n`;
  }
  return `<figure class="story-slot${more}" id="story-${id}" data-story="${id}"><p class="player-loading">${LOADING.story}</p></figure>\n`;
}

/**
 * Replaces every marker with its placeholder and lists the ids. A ▶ quote
 * that links to #anim- or #story- but is not exactly one marker line (two
 * markers in one quote, an extra line, an id with capitals) throws, so a
 * typo stops the build instead of leaving a plain quote on the page.
 */
export function replaceMarkers(html: string): Markers {
  const animations: string[] = [];
  const stories: string[] = [];
  const replaced = html.replace(QUOTE, (match, inner: string) => {
    const targets = [...inner.matchAll(TARGET)];
    if (targets.length === 0) return match;
    const text = inner.replace(/<[^>]+>/g, "").trim();
    const [target] = targets;
    if (targets.length > 1 || inner.includes("\n") || !target) {
      throw new Error(
        `「▶${text}」：一個標記只能有一行、一個連結。兩個標記之間要空一行。`,
      );
    }
    const kind = target[1] as MarkerKind;
    const id = target[2] ?? "";
    if (!ID.test(id)) {
      throw new Error(
        `「▶${text}」：#${kind}- 後面的 id「${id}」只能用小寫英文、數字、連字號。`,
      );
    }
    (kind === "anim" ? animations : stories).push(id);
    return slotHtml(kind, id);
  });
  return { html: replaced, animations, stories };
}
