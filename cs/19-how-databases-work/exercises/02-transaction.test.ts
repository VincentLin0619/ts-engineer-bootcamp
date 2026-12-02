import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { getBalance, transfer, transferAll } = await loadExercise<
  typeof import("./02-transaction.ts")
>(import.meta.dir, "02-transaction");

type AccountRow = { name: string; balance: number };

// Every test gets its own in-memory database: 小美 1000, 阿明 500, 小華 0.
function createDatabase(): Database {
  const db = new Database(":memory:");
  db.run(
    "CREATE TABLE accounts (name TEXT PRIMARY KEY, balance INTEGER NOT NULL)",
  );
  const insert = db.query("INSERT INTO accounts (name, balance) VALUES (?, ?)");
  insert.run("小美", 1000);
  insert.run("阿明", 500);
  insert.run("小華", 0);
  return db;
}

// Reads the table directly, without using the exercise functions.
function balances(db: Database): AccountRow[] {
  return db
    .query<AccountRow, []>("SELECT name, balance FROM accounts ORDER BY rowid")
    .all();
}

const START: AccountRow[] = [
  { name: "小美", balance: 1000 },
  { name: "阿明", balance: 500 },
  { name: "小華", balance: 0 },
];

// Runs `work` and gives back the message of the error it throws.
function errorMessage(work: () => void): string {
  try {
    work();
  } catch (error) {
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }
  return "沒有丟出錯誤";
}

describe("練習 02：用交易轉帳", () => {
  test("getBalance 回傳餘額，沒有這個帳戶時回傳 undefined", () => {
    const db = createDatabase();

    expect(getBalance(db, "小美")).toBe(1000);
    expect(getBalance(db, "小華")).toBe(0);
    expect(getBalance(db, "路人")).toBeUndefined();
  });

  test("transfer 從一個帳戶扣款、另一個帳戶入帳，總金額不變", () => {
    const db = createDatabase();
    transfer(db, "小美", "阿明", 300);

    expect(balances(db)).toEqual([
      { name: "小美", balance: 700 },
      { name: "阿明", balance: 800 },
      { name: "小華", balance: 0 },
    ]);
  });

  test("transfer：餘額剛好等於金額也可以轉", () => {
    const db = createDatabase();
    transfer(db, "阿明", "小華", 500);

    expect(balances(db)).toEqual([
      { name: "小美", balance: 1000 },
      { name: "阿明", balance: 0 },
      { name: "小華", balance: 500 },
    ]);
  });

  test("transfer：金額不大於 0 時丟出錯誤，餘額都不變", () => {
    const db = createDatabase();

    expect(errorMessage(() => transfer(db, "小美", "阿明", 0))).toBe(
      "轉帳金額必須大於 0",
    );
    expect(errorMessage(() => transfer(db, "小美", "阿明", -100))).toBe(
      "轉帳金額必須大於 0",
    );
    expect(balances(db)).toEqual(START);
  });

  test("transfer：轉出的帳戶不存在時丟出錯誤，餘額都不變", () => {
    const db = createDatabase();

    expect(errorMessage(() => transfer(db, "路人", "阿明", 100))).toBe(
      "找不到帳戶：路人",
    );
    expect(errorMessage(() => transfer(db, "路人", "過客", 100))).toBe(
      "找不到帳戶：路人",
    );
    expect(balances(db)).toEqual(START);
  });

  test("transfer：餘額不足時丟出錯誤，餘額都不變", () => {
    const db = createDatabase();

    expect(errorMessage(() => transfer(db, "阿明", "小美", 501))).toBe(
      "餘額不足：阿明 只有 500 元",
    );
    expect(errorMessage(() => transfer(db, "小華", "小美", 1))).toBe(
      "餘額不足：小華 只有 0 元",
    );
    expect(balances(db)).toEqual(START);
  });

  test("transfer：轉入的帳戶不存在時，已經扣掉的錢會退回來", () => {
    const db = createDatabase();

    expect(errorMessage(() => transfer(db, "小美", "路人", 300))).toBe(
      "找不到帳戶：路人",
    );
    expect(balances(db)).toEqual(START);
  });

  test("transfer 失敗之後，資料庫不在交易中，下一筆照常可以轉", () => {
    const db = createDatabase();
    errorMessage(() => transfer(db, "小美", "路人", 300));

    expect(db.inTransaction).toBe(false);
    transfer(db, "小美", "小華", 200);
    expect(balances(db)).toEqual([
      { name: "小美", balance: 800 },
      { name: "阿明", balance: 500 },
      { name: "小華", balance: 200 },
    ]);
  });

  test("transfer 用 db.transaction", () => {
    const db = createDatabase();
    transfer(db, "小美", "阿明", 1);

    expect(String(transfer)).toContain(".transaction(");
  });

  test("transferAll 依序做完每一筆，後面的可以用前面轉進來的錢", () => {
    const db = createDatabase();
    transferAll(db, [
      { from: "小美", to: "阿明", amount: 100 },
      { from: "阿明", to: "小華", amount: 600 },
    ]);

    expect(balances(db)).toEqual([
      { name: "小美", balance: 900 },
      { name: "阿明", balance: 0 },
      { name: "小華", balance: 600 },
    ]);
  });

  test("transferAll 空陣列什麼都不做", () => {
    const db = createDatabase();
    transferAll(db, []);

    expect(balances(db)).toEqual(START);
  });

  test("transferAll：其中一筆失敗，丟出那一筆的錯誤，前面成功的也全部復原", () => {
    const db = createDatabase();

    expect(
      errorMessage(() =>
        transferAll(db, [
          { from: "小美", to: "阿明", amount: 100 },
          { from: "阿明", to: "小華", amount: 50 },
          { from: "小華", to: "小美", amount: 999 },
        ]),
      ),
    ).toBe("餘額不足：小華 只有 50 元");
    expect(balances(db)).toEqual(START);

    expect(
      errorMessage(() =>
        transferAll(db, [
          { from: "小美", to: "阿明", amount: 100 },
          { from: "阿明", to: "路人", amount: 100 },
        ]),
      ),
    ).toBe("找不到帳戶：路人");
    expect(balances(db)).toEqual(START);
    expect(db.inTransaction).toBe(false);
  });

  test("transferAll 用 db.transaction", () => {
    const db = createDatabase();
    transferAll(db, [{ from: "小美", to: "阿明", amount: 1 }]);

    expect(String(transferAll)).toContain(".transaction(");
  });
});
