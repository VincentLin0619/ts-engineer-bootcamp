import { describe, expect, test } from "bun:test";
import { replaceMarkers } from "./markers.ts";

const SITE = "https://vincentlin0619.github.io/ts-engineer-bootcamp";

function html(markdown: string): string {
  return Bun.markdown.html(markdown);
}

describe("replaceMarkers", () => {
  test("an animation marker becomes a player slot", () => {
    const result = replaceMarkers(
      html(`> ▶ 動畫演示：[看迴圈](${SITE}/day-03/#anim-day03-count-done)\n`),
    );
    expect(result.animations).toEqual(["day03-count-done"]);
    expect(result.stories).toEqual([]);
    expect(result.html).toContain(
      '<figure class="player-slot" id="anim-day03-count-done" data-scene="day03-count-done">',
    );
    expect(result.html).not.toContain("blockquote");
  });

  test("a story marker becomes a story slot", () => {
    const result = replaceMarkers(
      html(
        `> ▶ 插畫：[\`bun run\` 與 \`bun check\`](${SITE}/day-01/#story-day01-run-vs-check)\n`,
      ),
    );
    expect(result.stories).toEqual(["day01-run-vs-check"]);
    expect(result.animations).toEqual([]);
    expect(result.html).toContain(
      '<figure class="story-slot" id="story-day01-run-vs-check" data-story="day01-run-vs-check">',
    );
  });

  test("a story marker before an animation marker keeps both", () => {
    const result = replaceMarkers(
      html(
        [
          `> ▶ 插畫：[一問一答](${SITE}/day-13/#story-day13-request-response)`,
          "",
          "中間的段落。",
          "",
          `> ▶ 動畫演示：[走一遍](${SITE}/day-13/#anim-day13-http-exchange)`,
          "",
        ].join("\n"),
      ),
    );
    expect(result.stories).toEqual(["day13-request-response"]);
    expect(result.animations).toEqual(["day13-http-exchange"]);
    expect(result.html).toContain("<p>中間的段落。</p>");
  });

  test("ordinary blockquotes are left alone", () => {
    const source = html(
      [
        "> 一般的引言，裡面有[連結](#anim-not-a-marker)。",
        "",
        `> ▶ 插畫：[圖](${SITE}/#story-home-daily-routine)`,
        "",
      ].join("\n"),
    );
    const result = replaceMarkers(source);
    expect(result.stories).toEqual(["home-daily-routine"]);
    expect(result.animations).toEqual([]);
    expect(result.html).toContain("一般的引言");
  });

  test("two markers in one quote stop the build", () => {
    const source = html(
      [
        `> ▶ 插畫：[一](${SITE}/day-01/#story-day01-run-vs-check)`,
        `> ▶ 動畫演示：[二](${SITE}/day-01/#anim-day01-variables)`,
        "",
      ].join("\n"),
    );
    expect(() => replaceMarkers(source)).toThrow("一個標記只能有一行");
  });

  test("an extra line in a marker stops the build", () => {
    const source = html(
      `> ▶ 插畫：[圖](${SITE}/day-01/#story-day01-run-vs-check)\n> 補充說明\n`,
    );
    expect(() => replaceMarkers(source)).toThrow("一個標記只能有一行");
  });

  test("an id with capitals or underscores stops the build", () => {
    for (const id of ["Day01", "day01_run"]) {
      const source = html(`> ▶ 插畫：[圖](${SITE}/day-01/#story-${id})\n`);
      expect(() => replaceMarkers(source)).toThrow(`id「${id}」`);
    }
  });
});
