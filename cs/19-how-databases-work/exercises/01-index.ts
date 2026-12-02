// Exercise 01: query plans, an index, and how tall a B-tree is.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/19
//
// Before calling queryPlan and addTitleIndex, the tests open a new
// ":memory:" database and create Day 12's `todos` table in it:
//
//   id        INTEGER PRIMARY KEY AUTOINCREMENT
//   title     TEXT NOT NULL
//   done      INTEGER NOT NULL DEFAULT 0
//   priority  TEXT NOT NULL

import type { Database } from "bun:sqlite";

// Ask SQLite how it would run `sql`, without running it. Put
// "EXPLAIN QUERY PLAN " in front of `sql`, then read every row with
// db.query<{ detail: string }, []>(...).all(). The `?` marks in `sql` need
// no values here, because SQLite only makes a plan. Return the `detail`
// text of every row, in the order SQLite gives them.
// Joining two pieces of SQL with a template string is fine here: `sql`
// comes from your own program, never from user input. Values still go in
// through `?` marks.
// Before any index:
// queryPlan(db, "SELECT id, title, done FROM todos WHERE title = ?")
//   -> ["SCAN todos"]
// queryPlan(db, "SELECT id, title FROM todos WHERE done = ? ORDER BY title")
//   -> ["SCAN todos", "USE TEMP B-TREE FOR ORDER BY"]
//   (no index to sort by, so SQLite sorts with a temporary B-tree)
// Older SQLite versions write "SCAN TABLE todos"; the tests accept both.
export function queryPlan(db: Database, sql: string): string[] {
  // TODO: EXPLAIN QUERY PLAN, then take `detail` from every row
  throw new Error("TODO：尚未完成 queryPlan");
}

// Create an index named idx_todos_title on the `title` column of `todos`.
// Run "CREATE INDEX IF NOT EXISTS idx_todos_title ON todos (title)" with
// db.run(...). Calling it twice must not fail.
// After it, the plan for WHERE title = ? starts with SEARCH:
// queryPlan(db, "SELECT id, title, done FROM todos WHERE title = ?")
//   -> ["SEARCH todos USING INDEX idx_todos_title (title=?)"]
export function addTitleIndex(db: Database): void {
  // TODO: one CREATE INDEX IF NOT EXISTS statement
  throw new Error("TODO：尚未完成 addTitleIndex");
}

// The fewest levels a B-tree needs to hold `rows` rows, with the same
// simplification as section 3 of the README ("100 keys, treated as 100
// paths"): every node splits into `keysPerNode` paths, so each level holds
// keysPerNode times as many rows as the level above it. 1 level holds
// keysPerNode rows, 2 levels keysPerNode × keysPerNode, and so on. Return
// the smallest number of levels that holds at least `rows` rows. 0 rows
// need 0 levels; 1 row or more need at least 1 level. keysPerNode is at
// least 2.
// Multiply in a loop: start with 1 level that holds keysPerNode rows;
// while that is fewer than `rows`, multiply it by keysPerNode and add
// 1 level. Do not use Math.log: its floating-point error (CS 02)
// turns btreeHeight(125, 5) into 4 instead of 3.
// btreeHeight(0, 100)         -> 0
// btreeHeight(1, 100)         -> 1
// btreeHeight(100, 100)       -> 1
// btreeHeight(101, 100)       -> 2
// btreeHeight(1_000_000, 100) -> 3
// btreeHeight(1_000_000, 2)   -> 20
export function btreeHeight(rows: number, keysPerNode: number): number {
  // TODO: multiply by keysPerNode until it reaches `rows`
  throw new Error("TODO：尚未完成 btreeHeight");
}
