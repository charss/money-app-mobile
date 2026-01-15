import { CATEGORY_TYPES } from "@/constants/General";
import * as schema from "@/db/schema";
import { accounts, transactions, categories, operations } from "@/db/schema";
import { cleanMath } from "@/helper/mathUtil";
import { eq, sql } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const newTransaction = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newTransaction: schema.NewTransaction,
  accountBalance: number
) => {
  const cleanedAmount = cleanMath(newTransaction.amount);
  try {
    await db.insert(transactions).values({
      amount: cleanedAmount,
      account_id: newTransaction.account_id,
      category_id: newTransaction.category_id,
      transaction_date: newTransaction.transaction_date,
      description: newTransaction.description,
    });

    let category = await db
      .update(categories)
      .set({ latest_account: newTransaction.account_id })
      .where(eq(categories.id, newTransaction.category_id))
      .returning();

    let sign = category[0].type === CATEGORY_TYPES.EXPENSE ? -1 : 1;
    let updatedBalance = cleanMath(accountBalance + cleanedAmount * sign);
    await db
      .update(accounts)
      .set({ balance: updatedBalance })
      .where(eq(accounts.id, newTransaction.account_id));
  } catch (err) {
    console.error("Error creating transaction", newTransaction, err);
  }
};

export const updateTransaction = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
  updates: Partial<schema.NewTransaction>
) => {
  const current = await db
    .select({
      transaction: transactions,
      category: categories,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.category_id, categories.id))
    .where(eq(transactions.id, id))
    .get();

  if (!current) throw new Error("Transaction not found");

  const oldTx = current.transaction;
  const oldCategory = current.category;

  if (!oldCategory) throw new Error("Old category not found");

  const newAmount =
    updates.amount !== undefined ? cleanMath(updates.amount) : oldTx.amount;
  const newAccountId = updates.account_id ?? oldTx.account_id;
  const newCategoryId = updates.category_id ?? oldTx.category_id;
  const newDescription =
    updates.description !== undefined ? updates.description : oldTx.description;
  const newDate = updates.transaction_date ?? oldTx.transaction_date;

  const isNoOp =
    newAmount === oldTx.amount &&
    newAccountId === oldTx.account_id &&
    newCategoryId === oldTx.category_id &&
    newDescription === oldTx.description &&
    newDate === oldTx.transaction_date;

  if (isNoOp) {
    // nothing changed → do NOTHING
    return oldTx;
  }

  const newCategory =
    newCategoryId === oldTx.category_id
      ? oldCategory
      : await db
          .select()
          .from(categories)
          .where(eq(categories.id, newCategoryId))
          .get();

  if (!newCategory) throw new Error("New category not found");

  const oldSign = oldCategory.type === CATEGORY_TYPES.EXPENSE ? -1 : 1;
  const newSign = newCategory.type === CATEGORY_TYPES.EXPENSE ? -1 : 1;

  const oldAccount = await db
    .select()
    .from(accounts)
    .where(eq(accounts.id, oldTx.account_id))
    .get();

  if (!oldAccount) throw new Error("Old account not found");

  const newAccount =
    newAccountId === oldTx.account_id
      ? oldAccount
      : await db
          .select()
          .from(accounts)
          .where(eq(accounts.id, newAccountId))
          .get();

  if (!newAccount) throw new Error("New account not found");

  if (oldTx.account_id === newAccountId) {
    const delta = cleanMath(-oldTx.amount * oldSign + newAmount * newSign);

    if (delta !== 0) {
      await db
        .update(accounts)
        .set({
          balance: cleanMath(oldAccount.balance + delta),
          _updated_at: new Date().toISOString(),
        })
        .where(eq(accounts.id, oldTx.account_id));
    }
  } else {
    await db
      .update(accounts)
      .set({
        balance: cleanMath(oldAccount.balance - oldTx.amount * oldSign),
        _updated_at: new Date().toISOString(),
      })
      .where(eq(accounts.id, oldTx.account_id));

    await db
      .update(accounts)
      .set({
        balance: cleanMath(newAccount.balance + newAmount * newSign),
        _updated_at: new Date().toISOString(),
      })
      .where(eq(accounts.id, newAccountId));
  }

  const newRevision = (oldTx.base_revision ?? 0) + 1;
  const updatedAt = new Date().toISOString();

  const cleanedUpdates = {
    ...updates,
    amount: newAmount,
    description: newDescription,
    transaction_date: newDate,
  };

  await db
    .update(transactions)
    .set({
      ...cleanedUpdates,
      base_revision: newRevision,
      _updated_at: updatedAt,
    })
    .where(eq(transactions.id, id));

  await db
    .update(categories)
    .set({ _derived_updated_at: new Date().toISOString() })
    .where(eq(categories.id, newCategoryId));

  if (oldTx.category_id !== newCategoryId) {
    await db
      .update(categories)
      .set({ _derived_updated_at: new Date().toISOString() })
      .where(eq(categories.id, oldTx.category_id));
  }

  await db.insert(operations).values({
    entity_type: "transactions",
    entity_id: id,
    op_type: "edit",
    payload: JSON.stringify(updates),
    base_revision: newRevision,
    status: "pending",
    retry_count: 0,
  });

  return {
    ...oldTx,
    ...cleanedUpdates,
    base_revision: newRevision,
    _updated_at: updatedAt,
  };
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

  let [latestTransaction] = await db
    .select()
    .from(schema.transactions)
    .where(eq(schema.transactions.category_id, categoryId))
    .orderBy(sql`${schema.transactions.transaction_date} DESC`)
    .limit(1);

  let toUpdate = latestTransaction.account_id ?? null;

  const rawAdjustment = type === CATEGORY_TYPES.EXPENSE ? amount : -amount;
  const safeAdjustment = cleanMath(rawAdjustment);

  await db
    .update(schema.accounts)
    .set({
      balance: sql`ROUND(${schema.accounts.balance} + ${safeAdjustment}, 2)`,
    })
    .where(eq(schema.accounts.id, accountId));

  await db
    .update(schema.categories)
    .set({ latest_account: toUpdate })
    .where(eq(schema.categories.id, categoryId));
};
