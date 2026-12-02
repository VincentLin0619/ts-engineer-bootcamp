import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { addTitleIndex, btreeHeight, queryPlan } = await loadExercise<
  typeof import("./01-index.ts")
>(import.meta.dir, "01-index");

// Every test gets its own empty in-memory database with Day 12's table.
function createDatabase(): Database {
  const db = new Database(":memory:");
  db.run(`
    CREATE TABLE todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL
    )
  `);
  return db;
}

// Newer SQLite versions write "SCAN todos"; older versions write
// "SCAN TABLE todos". Both mean "read every row".
const FULL_SCAN = /^SCAN (TABLE )?todos$/;
const BY_TITLE = "SELECT id, title, done FROM todos WHERE title = ?";

describe("練習 01：查詢計畫、索引與 B-tree 的高度", () => {
  test("queryPlan：還沒有索引時，用 title 找要從頭看到尾（SCAN）", () => {
    const db = createDatabase();

    const plan = queryPlan(db, BY_TITLE);
    expect(plan).toHaveLength(1);
    expect(plan[0]).toMatch(FULL_SCAN);
  });

  test("queryPlan 回傳每一列的 detail，照 SQLite 給的順序", () => {
    const db = createDatabase();

    const plan = queryPlan(
      db,
      "SELECT id, title FROM todos WHERE done = ? ORDER BY title",
    );
    expect(plan).toHaveLength(2);
    expect(plan[0]).toMatch(FULL_SCAN);
    expect(plan[1]).toBe("USE TEMP B-TREE FOR ORDER BY");
  });

  test("queryPlan：用主鍵 id 找，不用建索引就是 SEARCH", () => {
    const db = createDatabase();

    const plan = queryPlan(
      db,
      "SELECT id, title, done FROM todos WHERE id = ?",
    );
    expect(plan).toHaveLength(1);
    expect(plan[0]).toStartWith("SEARCH");
    expect(plan[0]).toContain("INTEGER PRIMARY KEY");
  });

  test("addTitleIndex 之後，用 title 找變成 SEARCH，而且用了 idx_todos_title", () => {
    const db = createDatabase();
    addTitleIndex(db);

    const plan = queryPlan(db, BY_TITLE);
    expect(plan).toHaveLength(1);
    const detail = String(plan[0]);
    expect(detail).toStartWith("SEARCH");
    expect(detail).toContain("idx_todos_title");
    expect(
      detail.includes("USING INDEX") || detail.includes("USING COVERING INDEX"),
    ).toBe(true);
  });

  test("addTitleIndex 建立在 todos 的 title 欄上，呼叫兩次也不會出錯", () => {
    const db = createDatabase();
    addTitleIndex(db);
    addTitleIndex(db);

    const indexes = db
      .query<{ name: string; tableName: string }, []>(
        "SELECT name, tbl_name AS tableName FROM sqlite_master WHERE type = 'index' AND name = 'idx_todos_title'",
      )
      .all();
    expect(indexes).toEqual([{ name: "idx_todos_title", tableName: "todos" }]);
    const columns = db
      .query<{ name: string }, []>("PRAGMA index_info('idx_todos_title')")
      .all()
      .map((column) => column.name);
    expect(columns).toEqual(["title"]);
  });

  test("btreeHeight：0 筆是 0 層，1 筆以上至少 1 層", () => {
    expect(btreeHeight(0, 100)).toBe(0);
    expect(btreeHeight(1, 100)).toBe(1);
    expect(btreeHeight(100, 100)).toBe(1);
    expect(btreeHeight(101, 100)).toBe(2);
    expect(btreeHeight(10_000, 100)).toBe(2);
    expect(btreeHeight(10_001, 100)).toBe(3);
  });

  test("btreeHeight：一百萬筆，每層 100 倍只要 3 層，每層 2 倍要 20 層", () => {
    expect(btreeHeight(1_000_000, 100)).toBe(3);
    expect(btreeHeight(1_000_001, 100)).toBe(4);
    expect(btreeHeight(100_000_000, 100)).toBe(4);
    expect(btreeHeight(1_000_000, 2)).toBe(20);
    expect(btreeHeight(524_288, 2)).toBe(19);
  });

  test("btreeHeight 剛好整除時不會多算一層", () => {
    expect(btreeHeight(125, 5)).toBe(3);
    expect(btreeHeight(126, 5)).toBe(4);
    expect(btreeHeight(15_625, 5)).toBe(6);
    expect(btreeHeight(8, 2)).toBe(3);
  });
});
