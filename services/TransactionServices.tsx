import { CATEGORY_TYPES } from "@/constants/General";
import * as schema from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const newTransaction = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newTransaction: schema.NewTransaction,
  accountBalance: number
) => {
  try {
    await db.insert(schema.transactions).values({
      amount: newTransaction.amount,
      account_id: newTransaction.account_id,
      category_id: newTransaction.category_id,
      transaction_date: newTransaction.transaction_date,
    });

    let category = await db
      .update(schema.categories)
      .set({ latest_account: newTransaction.account_id })
      .where(eq(schema.categories.id, newTransaction.category_id))
      .returning();

    let sign = category[0].type === CATEGORY_TYPES.EXPENSE ? -1 : 1;
    await db
      .update(schema.accounts)
      .set({ balance: accountBalance + newTransaction.amount * sign })
      .where(eq(schema.accounts.id, newTransaction.account_id));
  } catch (err) {
    console.error(err);
  }
};

export const deleteTransaction = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
  type: string,
  accountId: string,
  amount: number,
  categoryId: string
) => {
  await db.delete(schema.transactions).where(eq(schema.transactions.id, id));

  let latestTransaction = await db
    .select()
    .from(schema.transactions)
    .where(eq(schema.transactions.category_id, categoryId))
    .orderBy(sql`${schema.transactions.transaction_date} DESC`)
    .limit(1);

  let toUpdate: string | null = null;
  if (latestTransaction.length > 0) {
    toUpdate = latestTransaction[0].account_id;
  }

  let sign = type === CATEGORY_TYPES.EXPENSE ? 1 : -1;

  await db
    .update(schema.accounts)
    .set({ balance: sql`${schema.accounts.balance} + ${amount * sign}` })
    .where(eq(schema.accounts.id, accountId));

  await db
    .update(schema.categories)
    .set({ latest_account: toUpdate })
    .where(eq(schema.categories.id, categoryId));
};
