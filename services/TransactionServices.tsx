import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";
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
      .where(eq(schema.categories.id, newTransaction.category_id)).returning();

    let sign = category[0].type === 'expense' ? -1 : 1
    await db
      .update(schema.accounts)
      .set({ balance: accountBalance + (newTransaction.amount * sign) })
      .where(eq(schema.accounts.id, newTransaction.account_id));
  } catch (err) {
    console.error(err);
  }
};
