// Renders a lesson README to HTML for the site, using Bun's built-in
// Markdown parser, then rewrites the parts the site handles differently:
// heading ids, code highlighting, Mermaid, animation markers and links.

import { posix } from "node:path";
import { escapeHtml, highlightLines, toLanguage } from "./highlight.ts";
import { replaceMarkers } from "./markers.ts";
import { isExercisePath } from "./study-api.ts";

export type Heading = { id: string; text: string; level: 2 | 3 };

export type RenderedDoc = {
  /** Text of the first `# ` heading, without Markdown. */
  title: string;
  /** Blockquote directly under the title, if any (plain text). */
  lead: string | undefined;
  html: string;
  headings: Heading[];
  /** Estimated reading time in minutes (at least 3). */
  readingMinutes: number;
  /** Ids of every animation embedded on the page. */
  animations: string[];
  /** Ids of every story illustration embedded on the page. */
  stories: string[];
};

export type LinkContext = {
  /** Repository path of the Markdown file, for example `day-03-x/README.md`. */
  sourcePath: string;
  /** How many folders deep the output page is (`day-03/` is 1). */
  depth: number;
  /** Maps a repository path to a site path (no leading slash), if it has a page. */
  pageFor: (repoPath: string) => string | undefined;
  repoUrl: string;
  siteUrl: string;
};

const LANGUAGE_LABELS: Record<string, string> = {
  ts: "TypeScript",
  sql: "SQL",
  bash: "終端機",
  json: "JSON",
  text: "純文字",
};

const NUMBERED_LANGS = new Set(["ts", "sql", "json"]);

const ICON_TERMINAL =
  '<svg class="codeblock-terminal" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5L6.5 8l-4 3.5M8 11.5h5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ICON_COPY =
  '<svg class="codeblock-icon-copy" viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 5.5V3.6A1.1 1.1 0 0 0 9.4 2.5H3.6A1.1 1.1 0 0 0 2.5 3.6v5.8a1.1 1.1 0 0 0 1.1 1.1h1.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

const ICON_CHECK =
  '<svg class="codeblock-icon-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * Estimates reading time from Markdown source: CJK characters (~350/min),
 * Latin words (~220/min) and fenced code lines (~35/min), with a 3-min floor.
 */
export function estimateReadingMinutes(source: string): number {
  let codeLines = 0;
  const prose = source.replace(/```[\s\S]*?```/g, (block) => {
    const lines = block.split("\n");
    codeLines += Math.max(0, lines.length - 2);
    return " ";
  });
  const cleaned = prose
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_#>[\]()|-]/g, " ");
  const cjk = cleaned.match(/[\u3400-\u9fff\uf900-\ufaff]/g)?.length ?? 0;
  const latin = cleaned.match(/[A-Za-z0-9_]+/g)?.length ?? 0;
  const minutes = cjk / 350 + latin / 220 + codeLines / 35;
  return Math.max(3, Math.round(minutes));
}

export function decodeEntities(text: string): string {
  return text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

export function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ""));
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s　]+/g, "-")
    .replace(/[^\p{Letter}\p{Number}-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function renderCode(language: string | undefined, encoded: string): string {
  const source = decodeEntities(encoded).replace(/\n$/, "");
  if (language === "mermaid") {
    return `<div class="diagram"><div class="diagram-scroll"><pre class="mermaid" data-src="${escapeHtml(source)}">${escapeHtml(source)}</pre></div></div>`;
  }
  const lang = toLanguage(language);
  const label = LANGUAGE_LABELS[lang] ?? "純文字";
  const highlighted = highlightLines(source, lang);
  const numbered = NUMBERED_LANGS.has(lang) && highlighted.length >= 2;
  const linesAttr = numbered ? ' data-lines="numbered"' : "";
  const badge =
    lang === "bash"
      ? ICON_TERMINAL
      : '<span class="codeblock-dot" aria-hidden="true"></span>';
  const count =
    highlighted.length >= 4
      ? `<span class="codeblock-count">${highlighted.length} 行</span>`
      : "";
  const lines = highlighted
    .map((line) => `<span class="codeblock-line">${line}</span>`)
    .join("");
  return `<div class="codeblock" data-lang="${lang}"${linesAttr}><div class="codeblock-bar"><span class="codeblock-lang">${badge}${label}</span><span class="codeblock-actions">${count}<button class="codeblock-copy" type="button" aria-label="複製程式碼">${ICON_COPY}${ICON_CHECK}<span class="codeblock-copy-label" aria-live="polite">複製</span></button></span></div><div class="codeblock-scroll"><pre><code>${lines}</code></pre></div></div>`;
}

function rewriteHref(href: string, context: LinkContext): string {
  if (/^(https?:|mailto:|#)/.test(href)) {
    const sitePrefix = `${context.siteUrl}/`;
    if (href.startsWith(sitePrefix)) {
      return `${"../".repeat(context.depth)}${href.slice(sitePrefix.length)}`;
    }
    return href;
  }
  const [pathPart = "", hash = ""] = href.split("#");
  const resolved = posix.normalize(
    posix.join(posix.dirname(context.sourcePath), pathPart),
  );
  const anchor = hash ? `#${hash}` : "";
  const page = context.pageFor(resolved);
  if (page !== undefined)
    return `${"../".repeat(context.depth)}${page}${anchor}`;
  const kind = /\.[a-z]+$/i.test(resolved) ? "blob" : "tree";
  return `${context.repoUrl}/${kind}/main/${resolved.replace(/\/$/, "")}${anchor}`;
}

export function renderMarkdown(
  source: string,
  context: LinkContext,
): RenderedDoc {
  let html = Bun.markdown.html(source, {
    tables: true,
    tasklists: true,
    strikethrough: true,
  });

  // CommonMark leaves `**` as literal text when the closing marker sits
  // between a full-width punctuation mark and a letter, e.g. `**資料。**這樣`
  // or `**型別（type）**來`. Stop the build so it never reaches a page.
  const literalBold = html
    .replace(/<pre[\s\S]*?<\/pre>/g, "")
    .replace(/<code>[\s\S]*?<\/code>/g, "")
    .match(/[^<>\n]{0,12}\*\*[^<>\n]{0,12}/);
  if (literalBold) {
    throw new Error(
      `${context.sourcePath}：「${literalBold[0]}」裡的 ** 沒有變成粗體。把粗體結尾前的標點或（…）移到 ** 外面；要顯示 ** 這兩個字元本身，請放進反引號。`,
    );
  }

  // Title and the lead blockquote right under it.
  let title = "";
  html = html.replace(
    /<h1[^>]*>([\s\S]*?)<\/h1>\n?/,
    (_match, inner: string) => {
      title = stripTags(inner).trim();
      return "";
    },
  );
  let lead: string | undefined;
  html = html.replace(
    /^\s*<blockquote>\s*<p>([\s\S]*?)<\/p>\s*<\/blockquote>\n?/,
    (match, inner: string) => {
      if (inner.includes("▶")) return match;
      lead = stripTags(inner).trim();
      return "";
    },
  );

  // Animation and story markers, see markers.ts.
  const markers = replaceMarkers(html);
  html = markers.html;
  const { animations, stories } = markers;

  // Code blocks (including Mermaid).
  html = html.replace(
    /<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g,
    (_match, language: string | undefined, code: string) =>
      renderCode(language, code),
  );

  // A story illustration placed right above a Mermaid diagram takes its
  // place on the site. The diagram stays one click away (it has the 闖關
  // mode), and on GitHub the README still shows it.
  html = html.replace(
    /(<figure class="story-slot"[^>]*>[\s\S]*?<\/figure>\n)(<div class="diagram"><div class="diagram-scroll"><pre class="mermaid"[\s\S]*?<\/pre><\/div><\/div>)/g,
    (_match, story: string, diagram: string) =>
      `${story}<details class="diagram-alt"><summary>改看流程圖（可以一步一步播放，也可以闖關）</summary>${diagram}</details>\n`,
  );

  // Headings get readable ids that keep Chinese characters.
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  html = html.replace(
    /<h([23])[^>]*>([\s\S]*?)<\/h\1>/g,
    (_match, level: string, inner: string) => {
      const text = stripTags(inner).trim();
      const base = slugify(text) || "section";
      const count = used.get(base) ?? 0;
      used.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;
      const depth = level === "2" ? 2 : 3;
      headings.push({ id, text, level: depth });
      return `<h${level} id="${id}"><a class="heading-anchor" href="#${id}">${inner}</a></h${level}>`;
    },
  );

  // Links. Links to exercise files also record the file's repository path,
  // so the local study mode knows where to place an editor.
  html = html.replace(/href="([^"]+)"/g, (_match, href: string) => {
    const target = decodeEntities(href);
    const rewritten = `href="${escapeHtml(rewriteHref(target, context))}"`;
    if (/^(https?:|mailto:|#)/.test(target)) return rewritten;
    const repoPath = posix.normalize(
      posix.join(posix.dirname(context.sourcePath), target),
    );
    return isExercisePath(repoPath)
      ? `${rewritten} data-exercise="${escapeHtml(repoPath)}"`
      : rewritten;
  });

  // Wide tables scroll sideways on small screens.
  html = html
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, "</table></div>");

  // Self-check lists become real checkboxes that remember their state. A
  // one-line item is wrapped in a label, so tapping its text ticks the box
  // (much easier on a phone) and the text names the box for screen readers.
  let checkIndex = 0;
  const checkbox = (labelled: boolean): string => {
    checkIndex += 1;
    const name = labelled ? "" : ' aria-label="標記為已完成"';
    return `<input type="checkbox" class="task-list-item-checkbox" name="check-${checkIndex}" data-check="${checkIndex}"${name}>`;
  };
  html = html.replace(
    /<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled(?: checked)?>((?:(?!<\/?li|<ul|<ol|<p>)[\s\S])*)<\/li>/g,
    (_match, text: string) =>
      `<li class="task-list-item"><label>${checkbox(true)}${text}</label></li>`,
  );
  html = html.replace(
    /<input type="checkbox" class="task-list-item-checkbox" disabled( checked)?>/g,
    () => checkbox(false),
  );

  return {
    title,
    lead,
    html,
    headings,
    readingMinutes: estimateReadingMinutes(source),
    animations,
    stories,
  };
}
