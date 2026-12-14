import { describe, expect, test } from "bun:test";
import {
  decodeEntities,
  estimateReadingMinutes,
  type LinkContext,
  renderMarkdown,
  stripTags,
} from "./markdown.ts";

const CONTEXT: LinkContext = {
  sourcePath: "day-05-crud-in-memory/README.md",
  depth: 1,
  pageFor: () => undefined,
  repoUrl: "https://github.com/example/repo",
  siteUrl: "https://example.com/site",
};

/** Extracts code lines the same way the copy button does in the browser. */
function extractRenderedLines(html: string): string[] {
  const code = /<pre><code>([\s\S]*?)<\/code><\/pre>/.exec(html)?.[1] ?? "";
  if (!code) return [];
  return code
    .split('<span class="codeblock-line">')
    .slice(1)
    .map((chunk) => decodeEntities(stripTags(chunk.replace(/<\/span>$/, ""))));
}

describe("estimateReadingMinutes", () => {
  test("內容很短時保底回傳 3 分鐘", () => {
    expect(estimateReadingMinutes("")).toBe(3);
    expect(estimateReadingMinutes("# 標題\n\n短短一句話。")).toBe(3);
  });

  test("長中文課文與程式碼會隨篇幅增加預估閱讀時間", () => {
    const prose = "這是一段用來測試閱讀時間估算的中文課文內容。".repeat(70);
    const minutes = estimateReadingMinutes(prose);
    expect(minutes).toBeGreaterThanOrEqual(4);

    const withCode = `${prose}\n\n\`\`\`ts\n${"const x = 1;\n".repeat(70)}\`\`\``;
    expect(estimateReadingMinutes(withCode)).toBeGreaterThan(minutes);
  });
});

describe("renderMarkdown code blocks", () => {
  test("多行 TypeScript 區塊含行號、行數、複製鈕，且空行與特殊字元逐字還原", () => {
    const sourceCode = [
      "function first<T>(items: T[]): T | undefined {",
      "",
      "  return items.length > 0 && items[0] !== undefined ? items[0] : undefined;",
      "}",
    ].join("\n");
    const doc = renderMarkdown(
      `# Day 05 — 測試\n\n\`\`\`ts\n${sourceCode}\n\`\`\`\n`,
      CONTEXT,
    );

    expect(doc.readingMinutes).toBe(3);
    expect(doc.html).toContain(
      '<div class="codeblock" data-lang="ts" data-lines="numbered">',
    );
    expect(doc.html).toContain("TypeScript");
    expect(doc.html).toContain('<span class="codeblock-count">4 行</span>');
    expect(doc.html).toContain('class="codeblock-copy"');
    expect(doc.html).toContain(
      '<span class="codeblock-copy-label" aria-live="polite">複製</span>',
    );
    expect(doc.html).toContain('<span class="codeblock-line"></span>');
    // No literal newline between codeblock-line spans so <pre> never doubles spacing.
    expect(doc.html).not.toContain('</span>\n<span class="codeblock-line">');

    const lines = extractRenderedLines(doc.html);
    expect(lines).toHaveLength(4);
    expect(lines.join("\n")).toBe(sourceCode);
  });

  test("單行 TypeScript 不顯示行號也不顯示行數", () => {
    const doc = renderMarkdown("# 標題\n\n```ts\nconst n = 1;\n```\n", CONTEXT);
    expect(doc.html).toContain('<div class="codeblock" data-lang="ts">');
    expect(doc.html).not.toContain('data-lines="numbered"');
    expect(doc.html).not.toContain("codeblock-count");
    expect(doc.html).toContain('class="codeblock-copy"');
  });

  test("終端機 bash 區塊不加行號，並顯示終端機圖示與名稱", () => {
    const doc = renderMarkdown(
      "# 標題\n\n```bash\nbun install\nbun run day-01/examples/01-variables.ts\n```\n",
      CONTEXT,
    );
    expect(doc.html).toContain('<div class="codeblock" data-lang="bash">');
    expect(doc.html).not.toContain('data-lines="numbered"');
    expect(doc.html).toContain("終端機");
    expect(doc.html).toContain("codeblock-terminal");
  });

  test("未指定語言的區塊標記為純文字、不加行號、保留複製按鈕", () => {
    const doc = renderMarkdown("# 標題\n\n```\nline 1\nline 2\n```\n", CONTEXT);
    expect(doc.html).toContain('<div class="codeblock" data-lang="text">');
    expect(doc.html).not.toContain('data-lines="numbered"');
    expect(doc.html).toContain("純文字");
    expect(doc.html).toContain('class="codeblock-copy"');
  });

  test("Mermaid 區塊維持輸出為 diagram 而非 codeblock", () => {
    const doc = renderMarkdown(
      "# 標題\n\n```mermaid\nflowchart LR\n  A --> B\n```\n",
      CONTEXT,
    );
    expect(doc.html).toContain('<div class="diagram">');
    expect(doc.html).not.toContain('class="codeblock"');
  });
});
