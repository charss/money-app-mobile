import { db } from "@/db";
import * as schema from "@/db/schema";
import { accounts } from "@/db/schema";
import { AccountSyncDto } from "@/types/sync/AccountSyncDto";
import { eq, sql } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { Alert } from "react-native";
import { SyncManager } from "./online/SyncManagerClass";
import { SYSTEM_CATEGORY_ID } from "@/constants/General";
import { CategoryTypes } from "@/types/CategoryTypes";
import { AccountType } from "@/types/AccountTypes";

export const getAccountById = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  accountId: string,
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
  newAccount: schema.NewAccount,
) => {
  await db.transaction(async (tx) => {
    const [insertAccount] = await tx
      .insert(schema.accounts)
      .values({
        name: newAccount.name,
        account_type: newAccount.account_type,
        balance: newAccount.balance ?? 0,
        credit_limit: newAccount.credit_limit ?? 0,
        owed: newAccount.owed ?? 0,
        total_debt: newAccount.total_debt ?? 0,
        goal: newAccount.goal ?? 0,
        is_fave_account: newAccount.is_fave_account ?? false,
        target_date: newAccount.target_date?.split("T")[0] ?? null,
      })
      .returning();

    const savedAccountId = insertAccount.id;

    const [insertCategory] = await tx
      .insert(schema.categories)
      .values({
        name: newAccount.name,
        type: CategoryTypes.TRANSFER,
        transfer_acc_id: savedAccountId,
        is_savings: insertAccount.account_type === AccountType.savings,
      })
      .returning();

    const initialBalance = newAccount.balance || 0;
    if (initialBalance !== 0) {
      await tx.insert(schema.transactions).values({
        account_id: savedAccountId,
        category_id: SYSTEM_CATEGORY_ID,
        amount: initialBalance,
        description: "Opening Balance",
        _localOnly: false,
      });
    }

    await SyncManager.enqueue("CREATE_ACCOUNT", {
      id: savedAccountId,
      name: insertAccount.name,
      type: insertAccount.account_type.toUpperCase(),
      balance: insertAccount,
      creditLimit: insertAccount.credit_limit,
      owed: insertAccount.owed,
      totalDebt: insertAccount.total_debt,
      goal: insertAccount.goal,
      inTotalBalance: true,
      description: null,
      category: {
        id: insertCategory.id,
        name: newAccount.name,
        type: "transfer",
      },
    });
  });
};

export const deleteAccount = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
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
        "This account has transactions assigned. Please move or delete them first",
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
  fromServer: boolean = false,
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
            account_type: acc.type,
            _localOnly: !fromServer,
          };
          return mapped;
        }),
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
  toEdit: schema.NewAccount,
): Promise<void> => {
  try {
    await db.transaction(async (tx) => {
      const current = await tx.query.accounts.findFirst({
        where: eq(accounts.id, id),
      });

      if (!current) throw new Error("Account not found");

      const oldBalance = Number(current.balance || 0);
      const newBalance = Number(toEdit.balance || 0);
      const diff = newBalance - oldBalance;

      await tx
        .update(accounts)
        .set({
          ...toEdit,
          target_date: toEdit.target_date?.split("T")[0] ?? null,
          _updated_at: sql`(current_timestamp)`,
        })
        .where(eq(accounts.id, id));

      if (toEdit.name) {
        await tx
          .update(schema.categories)
          .set({ name: toEdit.name, _updated_at: sql`(current_timestamp)` })
          .where(eq(schema.categories.transfer_acc_id, id));
      }

      if (diff !== 0) {
        await db.insert(schema.transactions).values({
          account_id: id,
          category_id: SYSTEM_CATEGORY_ID,
          amount: Number(diff),
          description: `Balance Adjustment (from ${oldBalance} to ${newBalance})`,
          _localOnly: false,
        });
      }

      console.log(`Account and adjustment transaction updated successfully`);
    });
  } catch (error) {
    console.error("Failed to update account:", error);
    throw error;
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
