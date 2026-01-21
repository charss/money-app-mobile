import * as schema from "@/db/schema";
import { accounts, transactions, categories, operations } from "@/db/schema";
import { cleanMath } from "@/helper/mathUtil";
import { CategoryTypes } from "@/types/CategoryTypes";
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const getFilteredTransaction = (
  db: ExpoSQLiteDatabase<typeof schema>,
  filters: {
    startDate?: string;
    endDate?: string;
    accountIds?: string[];
    categoryIds?: string[];
    offset: number;
  },
) => {
  const { startDate, endDate, accountIds, categoryIds, offset } = filters;

  const whereConditions = [];

  if (startDate && endDate) {
    whereConditions.push(
      gte(
        sql`datetime(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        sql`datetime(${startDate})`,
      ),
      lte(
        sql`datetime(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        sql`datetime(${endDate})`,
      ),
    );
  }

  if (accountIds && accountIds.length > 0) {
    whereConditions.push(inArray(transactions.account_id, accountIds));
  }

  if (categoryIds && categoryIds.length > 0) {
    whereConditions.push(inArray(transactions.category_id, categoryIds));
  }

  return db
    .select({
      id: transactions.id,
      amount: transactions.amount,
      accountId: transactions.account_id,
      accountName: accounts.name,
      categoryId: transactions.category_id,
      categoryName: categories.name,
      type: categories.type,
      description: transactions.description,
      transactionDate: sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + 28800, 'unixepoch')`,
    })
    .from(transactions)
    .leftJoin(accounts, eq(transactions.account_id, accounts.id))
    .leftJoin(categories, eq(transactions.category_id, categories.id))
    .where(and(...whereConditions))
    .orderBy(sql`${transactions.transaction_date} DESC`);
};

export const newTransaction = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newTransaction: schema.NewTransaction,
  accountBalance: number,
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

    let sign = category[0].type === CategoryTypes.EXPENSE ? -1 : 1;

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
  updates: Partial<schema.NewTransaction>,
) => {
  return await db.transaction(async (tx) => {
    const current = await tx
      .select({ transaction: transactions, category: categories })
      .from(transactions)
      .leftJoin(categories, eq(transactions.category_id, categories.id))
      .where(eq(transactions.id, id))
      .get();

    if (!current || !current.category)
      throw new Error("Transaction or Category not found");

    const oldTx = current.transaction;
    const oldCat = current.category;

    const newAmount =
      updates.amount !== undefined ? cleanMath(updates.amount) : oldTx.amount;
    const newAccountId = updates.account_id ?? oldTx.account_id;
    const newCategoryId = updates.category_id ?? oldTx.category_id;

    const newCat =
      newCategoryId === oldTx.category_id
        ? oldCat
        : await tx
            .select()
            .from(categories)
            .where(eq(categories.id, newCategoryId))
            .get();

    if (!newCat) throw new Error("New category not found");

    const oldSign = oldCat.type === CategoryTypes.EXPENSE ? -1 : 1;
    const newSign = newCat.type === CategoryTypes.EXPENSE ? -1 : 1;

    const oldAccount = await tx
      .select()
      .from(accounts)
      .where(eq(accounts.id, oldTx.account_id))
      .get();
    if (!oldAccount) throw new Error("Old account not found");

    if (oldTx.account_id === newAccountId) {
      const delta = cleanMath(newAmount * newSign - oldTx.amount * oldSign);
      if (delta !== 0) {
        await tx
          .update(accounts)
          .set({
            balance: cleanMath(oldAccount.balance + delta),
            _updated_at: new Date().toISOString(),
          })
          .where(eq(accounts.id, oldTx.account_id));
      }
    } else {
      const newAccount = await tx
        .select()
        .from(accounts)
        .where(eq(accounts.id, newAccountId))
        .get();
      if (!newAccount) throw new Error("New account not found");

      await tx
        .update(accounts)
        .set({
          balance: cleanMath(oldAccount.balance - oldTx.amount * oldSign),
        })
        .where(eq(accounts.id, oldTx.account_id));
      await tx
        .update(accounts)
        .set({ balance: cleanMath(newAccount.balance + newAmount * newSign) })
        .where(eq(accounts.id, newAccountId));
    }

    const updatedAt = new Date().toISOString();
    const newRevision = (oldTx.base_revision ?? 0) + 1;
    const finalUpdates = {
      ...updates,
      amount: newAmount,
      base_revision: newRevision,
      _updated_at: updatedAt,
    };

    await tx
      .update(transactions)
      .set(finalUpdates)
      .where(eq(transactions.id, id));

    const catIds = [...new Set([oldTx.category_id, newCategoryId])];
    for (const cId of catIds) {
      await tx
        .update(categories)
        .set({ _derived_updated_at: updatedAt })
        .where(eq(categories.id, cId));
    }

    await tx.insert(operations).values({
      entity_type: "transactions",
      entity_id: id,
      op_type: "edit",
      payload: JSON.stringify(finalUpdates),
      base_revision: newRevision,
      status: "pending",
      retry_count: 0,
    });

    return { ...oldTx, ...finalUpdates };
  });
};

export const deleteTransaction = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  id: string,
  type: string,
  accountId: string,
  amount: number,
  categoryId: string,
) => {
  await db.transaction(async (tx) => {
    await tx.delete(schema.transactions).where(eq(schema.transactions.id, id));

    let [latestTransaction] = await db
      .select()
      .from(schema.transactions)
      .where(eq(schema.transactions.category_id, categoryId))
      .orderBy(desc(schema.transactions.transaction_date))
      .limit(1);

    let toUpdate = latestTransaction?.account_id ?? null;

    const rawAdjustment = type === CategoryTypes.EXPENSE ? amount : -amount;
    const safeAdjustment = cleanMath(rawAdjustment);

    await tx
      .update(schema.accounts)
      .set({
        balance: sql`ROUND(${schema.accounts.balance} + ${safeAdjustment}, 2)`,
      })
      .where(eq(schema.accounts.id, accountId));

    await tx
      .update(schema.categories)
      .set({ latest_account: toUpdate })
      .where(eq(schema.categories.id, categoryId));
  });
};
