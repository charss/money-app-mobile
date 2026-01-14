import * as schema from "@/db/schema";
import { AccountSyncDto } from "@/types/sync/AccountSyncDto";
import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { SyncManager } from "./online/SyncManagerClass";
import { db } from "@/db";
import { Alert } from "react-native";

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

    let categoryInsertRes = await db
      .insert(schema.categories)
      .values({
        name: newAccount.name,
        type: "transfer",
        transfer_acc_id: insertRes[0].id,
      })
      .returning()
      .catch(async (err) => {
        await deleteAccount(db, insertRes[0].id);
        throw new Error("Error in creating account.");
      });

    await SyncManager.enqueue("CREATE_ACCOUNT", {
      id: insertRes[0].id,
      name: newAccount.name,
      type: "REGULAR",
      goal: null,
      balance: 0,
      creditLimit: 0,
      inTotalBalance: true,
      description: null,
      category: {
        id: categoryInsertRes[0].id,
        name: newAccount.name,
        type: "transfer",
      },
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
