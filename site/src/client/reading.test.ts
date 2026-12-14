import { describe, expect, test } from "bun:test";
import {
  extractCodeText,
  isScrolledToBottom,
  pickActiveHeadingId,
  safeDecodeFragment,
} from "./reading.ts";

describe("extractCodeText", () => {
  test("將逐行內容以換行接合並保留空行", () => {
    expect(extractCodeText(["const a = 1;", "", "const b = 2;"])).toBe(
      "const a = 1;\n\nconst b = 2;",
    );
  });

  test("空陣列回傳空字串", () => {
    expect(extractCodeText([])).toBe("");
  });
});

describe("safeDecodeFragment", () => {
  test("正常解碼百分號編碼的中文片段", () => {
    expect(safeDecodeFragment("#%E8%A7%80%E5%BF%B5%E8%AA%AA%E6%98%8E")).toBe(
      "觀念說明",
    );
  });

  test("遇到不合法的 % 序列時不拋例外，直接回傳原字串", () => {
    expect(safeDecodeFragment("#100%")).toBe("100%");
    expect(safeDecodeFragment("#%E0%A4%A")).toBe("%E0%A4%A");
  });
});

describe("isScrolledToBottom", () => {
  test("頁面未捲動（scrollY 為 0）即使整頁短於視窗也不視為捲到底", () => {
    expect(isScrolledToBottom(0, 1200, 900)).toBe(false);
    expect(isScrolledToBottom(0, 1000, 1000)).toBe(false);
  });

  test("有向下捲動且到達底部容差內才回傳 true", () => {
    expect(isScrolledToBottom(400, 800, 1200)).toBe(true);
    expect(isScrolledToBottom(398, 800, 1200)).toBe(true);
    expect(isScrolledToBottom(300, 800, 1200)).toBe(false);
  });
});

describe("pickActiveHeadingId", () => {
  const headings = [
    { id: "intro", top: 200 },
    { id: "syntax", top: 600 },
    { id: "practice", top: 1100 },
  ];

  test("沒有任何標題時回傳 undefined", () => {
    expect(pickActiveHeadingId([], 100, false)).toBeUndefined();
  });

  test("尚未捲過第一個標題時回傳第一個標題", () => {
    expect(pickActiveHeadingId(headings, 100, false)).toBe("intro");
  });

  test("捲動到中段時回傳最後一個已超過門檻的標題", () => {
    const scrolled = [
      { id: "intro", top: -320 },
      { id: "syntax", top: 80 },
      { id: "practice", top: 450 },
    ];
    expect(pickActiveHeadingId(scrolled, 100, false)).toBe("syntax");
  });

  test("捲動到頁面最底端時鎖定最後一個標題", () => {
    const nearBottom = [
      { id: "intro", top: -700 },
      { id: "syntax", top: -200 },
      { id: "practice", top: 240 },
    ];
    expect(pickActiveHeadingId(nearBottom, 100, true)).toBe("practice");
  });
});
