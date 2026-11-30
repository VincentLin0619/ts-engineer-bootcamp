import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const { contractFor, formatContract } = await loadExercise<
  typeof import("./03-api-contract.ts")
>(import.meta.dir, "03-api-contract");

describe("練習 03（加練）：寫出一個資源的 API 約定", () => {
  test("contractFor 回傳五個端點，順序是 C、R、R、U、D", () => {
    expect(contractFor("notes")).toEqual([
      { method: "POST", path: "/notes", status: 201 },
      { method: "GET", path: "/notes", status: 200 },
      { method: "GET", path: "/notes/:id", status: 200 },
      { method: "PATCH", path: "/notes/:id", status: 200 },
      { method: "DELETE", path: "/notes/:id", status: 204 },
    ]);
  });

  test("contractFor 換一個資源，形狀不變", () => {
    const books = contractFor("books");
    expect(books).toHaveLength(5);
    expect(books[0]).toEqual({ method: "POST", path: "/books", status: 201 });
    expect(books[4]).toEqual({
      method: "DELETE",
      path: "/books/:id",
      status: 204,
    });
  });

  test("formatContract 把每個端點印成一行", () => {
    expect(
      formatContract([
        { method: "POST", path: "/notes", status: 201 },
        { method: "DELETE", path: "/notes/:id", status: 204 },
      ]),
    ).toEqual(["POST /notes → 201", "DELETE /notes/:id → 204"]);
    expect(formatContract([])).toEqual([]);
  });
});
