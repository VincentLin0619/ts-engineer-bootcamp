// Reference solution for exercise 01: query plans, an index, and how tall
// a B-tree is.

import type { Database } from "bun:sqlite";

export function queryPlan(db: Database, sql: string): string[] {
  const rows = db
    .query<{ detail: string }, []>(`EXPLAIN QUERY PLAN ${sql}`)
    .all();
  return rows.map((row) => row.detail);
}

export function addTitleIndex(db: Database): void {
  db.run("CREATE INDEX IF NOT EXISTS idx_todos_title ON todos (title)");
}

export function btreeHeight(rows: number, keysPerNode: number): number {
  if (rows === 0) {
    return 0;
  }
  let levels = 1;
  let capacity = keysPerNode;
  while (capacity < rows) {
    capacity = capacity * keysPerNode;
    levels++;
  }
  return levels;
}
