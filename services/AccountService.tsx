import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const newAccount = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newAccount: schema.NewAccount
) => {
  try {
    let insertRes: schema.Accounts[] = await db
      .insert(schema.accounts)
      .values({
        name: newAccount.name,
        balance: newAccount.balance,
        is_fave_account: newAccount.is_fave_account,
        account_type: newAccount.account_type.toLowerCase(),
      })
      .returning();

    await db
      .insert(schema.categories)
      .values({
        name: newAccount.name,
        type: "transfer",
        transfer_acc_id: "123",
      })
      .catch(async (err) => {
        await deleteAccount(db, insertRes[0].id);
        throw new Error("Error in creating account.");
      });
  } catch (err) {
    console.error(err);
  }
};

export const deleteAccount = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string
) => {
  try {
    await db.delete(schema.accounts).where(eq(schema.accounts.id, id));
  } catch (err) {
    console.error(err);
  }
};
