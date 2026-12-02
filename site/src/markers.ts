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

// One blockquote whose paragraph starts with ▶ and holds a #anim- or
// #story- link. The parts between never cross the end of the blockquote,
// so one marker cannot swallow the next.
const MARKER =
  /<blockquote>\s*<p>▶(?:(?!<\/blockquote>)[\s\S])*?#(anim|story)-([a-z0-9-]+)"(?:(?!<\/blockquote>)[\s\S])*?<\/blockquote>\n?/g;

const LOADING = {
  anim: "動畫載入中。沒有出現的話，請確認瀏覽器允許 JavaScript。",
  story: "插畫載入中。沒有出現的話，請確認瀏覽器允許 JavaScript。",
} as const;

/** The placeholder the browser script turns into a player. */
export function slotHtml(kind: MarkerKind, id: string): string {
  if (kind === "anim") {
    return `<figure class="player-slot" id="anim-${id}" data-scene="${id}"><p class="player-loading">${LOADING.anim}</p></figure>\n`;
  }
  return `<figure class="story-slot" id="story-${id}" data-story="${id}"><p class="player-loading">${LOADING.story}</p></figure>\n`;
}

/** Replaces every marker with its placeholder and lists the ids. */
export function replaceMarkers(html: string): Markers {
  const animations: string[] = [];
  const stories: string[] = [];
  const replaced = html.replace(
    MARKER,
    (_match, kind: MarkerKind, id: string) => {
      (kind === "anim" ? animations : stories).push(id);
      return slotHtml(kind, id);
    },
  );
  return { html: replaced, animations, stories };
}
