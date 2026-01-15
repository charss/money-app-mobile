import { db } from "@/db";
import * as schema from "@/db/schema";
import { accounts } from "@/db/schema";
import { AccountSyncDto } from "@/types/sync/AccountSyncDto";
import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { Alert } from "react-native";
import { SyncManager } from "./online/SyncManagerClass";

export const getAccountById = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  accountId: string
): Promise<schema.Accounts | null> => {
  try {
    const account = await db
      .select()
      .from(schema.accounts)
      .where(eq(schema.accounts.id, accountId))
      .get();

    if (!account) return null;

    return account;
  } catch (error) {
    console.error("Error fetching account:", error);
    return null;
  }
};

export const newAccount = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newAccount: schema.NewAccount
) => {
  try {
    const insertRes = await db
      .insert(schema.accounts)
      .values({
        name: newAccount.name,
        account_type: newAccount.account_type.toLowerCase(),
        balance: newAccount.balance ?? 0,
        credit_limit: newAccount.credit_limit ?? 0,
        owed: newAccount.owed ?? 0,
        total_debt: newAccount.total_debt ?? 0,
        goal: newAccount.goal ?? 0,
        is_fave_account: newAccount.is_fave_account ?? false,
      })
      .returning();

    const accountId = insertRes[0].id;

    const categoryInsertRes = await db
      .insert(schema.categories)
      .values({
        name: newAccount.name,
        type: "transfer",
        transfer_acc_id: accountId,
      })
      .returning()
      .catch(async (err) => {
        await deleteAccount(db, accountId);
        throw new Error("Error creating transfer category.");
      });

    const categoryId = categoryInsertRes[0].id;

    await SyncManager.enqueue("CREATE_ACCOUNT", {
      id: accountId,
      name: newAccount.name,
      type: newAccount.account_type.toUpperCase(),
      balance: newAccount.balance ?? 0,
      creditLimit: newAccount.credit_limit ?? 0,
      owed: newAccount.owed ?? 0,
      totalDebt: newAccount.total_debt ?? 0,
      goal: newAccount.goal ?? 0,
      inTotalBalance: true,
      description: null,
      category: {
        id: categoryId,
        name: newAccount.name,
        type: "transfer",
      },
    });
  } catch (err) {
    console.error("Failed to create new account:", err);
  }
};

export const deleteAccount = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string
) => {
  try {
    await db
      .delete(schema.categories)
      .where(eq(schema.categories.transfer_acc_id, id));
    await db.delete(schema.accounts).where(eq(schema.accounts.id, id));
  } catch (err: any) {
    if (err.message.includes("FOREIGN KEY constraint failed")) {
      Alert.alert(
        "Cannot delete account",
        "This account has transactions assigned. Please move or delete them first"
      );
    } else {
      console.error(err);
      Alert.alert("Error", "Failed to delete account.");
    }
  }
};

export const bulkInsertAccounts = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  accounts: AccountSyncDto[],
  fromServer: boolean = false
): Promise<void> => {
  try {
    await db
      .insert(schema.accounts)
      .values(
        accounts.map((acc) => {
          let mapped = {
            id: acc.id,
            name: acc.name,
            balance: 0, // TODO
            // is_fave_account: acc.isFaveAccount,
            account_type: acc.type.toUpperCase(),
            _localOnly: !fromServer,
          };
          return mapped;
        })
      )
      .returning();
  } catch (err) {
    console.error("Bulk insert failed:", err);
    throw err;
  }
};

export const updateAccount = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
  account: schema.NewAccount
): Promise<void> => {
  try {
    await db.update(accounts).set(account).where(eq(accounts.id, id));

    console.log(`Account ${id} updated successfully.`);
  } catch (error) {
    console.error("Error updating account:", error);
  }
};

export const syncAccounts = async (delta: {
  created?: any[];
  updated?: any[];
  deleted?: any[];
}) => {
  if (!delta) return;

  if (delta.created) {
    for (const acc of delta.created) {
      console.log(acc);
      await db.insert(schema.accounts).values({
        id: acc.id,
        name: acc.name,
        balance: acc.balance,
        is_fave_account: acc.isFaveAccount,
        account_type: acc.accountType,
        _created_at: acc.createdAt,
        _updated_at: acc.updatedAt,
      });
    }
  }
  if (delta.updated) {
    for (const acc of delta.updated) {
      // TODO: ADD UPDATE HERE
    }
  }
  if (delta.deleted) {
    for (const acc of delta.deleted) {
      // TODO: ADD DELETE HERE
    }
  }
};

// export async function syncAccounts(delta: {
//   created?: any[];
//   updated?: any[];
//   deleted?: any[];
// }) {
//   if (!delta) return;

//   if (delta.created) {
//     for (const acc of delta.created) {
//       await db
//     }
//   }
// }
