// Reference solution for exercise 02: bank transfers with transactions.

import type { Database } from "bun:sqlite";

export type Transfer = { from: string; to: string; amount: number };

export function getBalance(db: Database, name: string): number | undefined {
  const row = db
    .query<{ balance: number }, [string]>(
      "SELECT balance FROM accounts WHERE name = ?",
    )
    .get(name);
  if (row === null) {
    return undefined;
  }
  return row.balance;
}

export function transfer(
  db: Database,
  from: string,
  to: string,
  amount: number,
): void {
  const move = db.transaction(() => {
    if (amount <= 0) {
      throw new Error("轉帳金額必須大於 0");
    }
    const balance = getBalance(db, from);
    if (balance === undefined) {
      throw new Error(`找不到帳戶：${from}`);
    }
    if (balance < amount) {
      throw new Error(`餘額不足：${from} 只有 ${balance} 元`);
    }
    db.query("UPDATE accounts SET balance = balance - ? WHERE name = ?").run(
      amount,
      from,
    );
    const result = db
      .query("UPDATE accounts SET balance = balance + ? WHERE name = ?")
      .run(amount, to);
    // No row changed: there is no account `to`. Throwing here makes the
    // transaction undo the withdrawal above.
    if (result.changes === 0) {
      throw new Error(`找不到帳戶：${to}`);
    }
  });
  move();
}

export function transferAll(
  db: Database,
  transfers: readonly Transfer[],
): void {
  const moveAll = db.transaction(() => {
    for (const item of transfers) {
      transfer(db, item.from, item.to, item.amount);
    }
  });
  moveAll();
}
