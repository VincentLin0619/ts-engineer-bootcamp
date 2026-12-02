// Exercise 02: bank transfers with transactions.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/19
//
// Before calling your functions, the tests open a new ":memory:" database
// and create this table in it:
//
//   name     TEXT PRIMARY KEY   (the account's owner, for example "小美")
//   balance  INTEGER NOT NULL   (whole 元, never a decimal)
//
// Values go in through `?` marks, as on Day 12.

import type { Database } from "bun:sqlite";

export type Transfer = { from: string; to: string; amount: number };

// The balance of the account `name`, or undefined when there is no such
// account. Use SELECT balance FROM accounts WHERE name = ? with get(), and
// the row type { balance: number }, written as on Day 12:
// db.query<{ balance: number }, [string]>(...). Remember: get() gives null
// when no row matches, but this function returns undefined.
// getBalance(db, "小美") -> 1000
// getBalance(db, "路人") -> undefined
export function getBalance(db: Database, name: string): number | undefined {
  // TODO: SELECT ... WHERE name = ?, then turn null into undefined
  throw new Error("TODO：尚未完成 getBalance");
}

// Move `amount` 元 from the account `from` to the account `to`.
// Wrap the work in db.transaction(...) and call the function it gives
// back; the tests check that you use db.transaction. Inside, do these
// steps in this order:
//   1. amount is 0 or less: throw new Error("轉帳金額必須大於 0").
//   2. Read the balance of `from`. No such account:
//      throw new Error(`找不到帳戶：${from}`).
//   3. The balance is smaller than amount:
//      throw new Error(`餘額不足：${from} 只有 ${balance} 元`).
//      A balance exactly equal to amount is enough.
//   4. Take amount out of `from` with
//      UPDATE accounts SET balance = balance - ? WHERE name = ?
//   5. Put amount into `to` with
//      UPDATE accounts SET balance = balance + ? WHERE name = ?
//      When result.changes is 0, there is no account `to`:
//      throw new Error(`找不到帳戶：${to}`).
// Whenever an error is thrown, both balances stay exactly as they were
// before the call, even after step 4 already ran: the transaction rolls it
// back. After the error the database is no longer in a transaction, so the
// next transfer works as usual.
// With 小美 1000 and 阿明 500:
// transfer(db, "小美", "阿明", 300)  -> 小美 700, 阿明 800
// transfer(db, "小美", "路人", 300)  -> throws 找不到帳戶：路人; 小美 still 1000
// transfer(db, "阿明", "小美", 9999) -> throws 餘額不足：阿明 只有 500 元
export function transfer(
  db: Database,
  from: string,
  to: string,
  amount: number,
): void {
  // TODO: db.transaction(() => { ...the five steps... }), then call it
  throw new Error("TODO：尚未完成 transfer");
}

// Make every transfer in `transfers`, in order, as one transaction: all of
// them happen, or none of them do. Wrap a loop that calls transfer(...)
// for each item in db.transaction(...), and call the function it gives
// back; the tests check this too.
// When one transfer fails, throw the same error that transfer threw, and
// leave every balance exactly as it was before transferAll was called:
// the transfers before the failing one are rolled back too. After the
// error the database is no longer in a transaction.
// An empty array changes nothing and does not throw.
// With 小美 1000, 阿明 500 and 小華 0:
// transferAll(db, [{ from: "小美", to: "阿明", amount: 100 },
//                  { from: "阿明", to: "小華", amount: 600 }])
//   -> 小美 900, 阿明 0, 小華 600
// transferAll(db, [{ from: "小美", to: "阿明", amount: 100 },
//                  { from: "小華", to: "小美", amount: 50 }])
//   -> throws 餘額不足：小華 只有 0 元; 小美 1000, 阿明 500, 小華 0
export function transferAll(
  db: Database,
  transfers: readonly Transfer[],
): void {
  // TODO: db.transaction(() => { for each item, call transfer }), then call it
  throw new Error("TODO：尚未完成 transferAll");
}
