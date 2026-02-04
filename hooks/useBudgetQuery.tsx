import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useDatabase from "./useDatabase";
import { getCalendars } from "expo-localization";
import { useMemo } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { endOfMonth, startOfMonth } from "date-fns";
import { and, between, eq, inArray, or, sql } from "drizzle-orm";
import { budgets, categories, transactions } from "@/db/schema";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { CategoryTypes } from "@/types/CategoryTypes";

export function useBudgetQuery() {
  const db = useDatabase();
  const { month, year, update } = useDateBudgetStore();
  const timezone = getCalendars()[0].timeZone;

  const { startDate, endDate, offset } = useMemo(() => {
    const start = formatInTimeZone(
      startOfMonth(new Date(`${year}-${month}-01T00:00:00Z`)),
      timezone!,
      "yyyy-MM-dd HH:mm",
    );
    const end = formatInTimeZone(
      endOfMonth(start),
      timezone!,
      "yyyy-MM-dd HH:mm",
    );
    const d = new Date();
    const off = (d.getTimezoneOffset() / 60) * -1 * 3600;

    return { startDate: start, endDate: end, offset: off };
  }, [month, year, timezone]);

  const query = useMemo(() => {
    const whereConditions = [
      eq(transactions.category_id, categories.id),
      between(
        sql<string>`DATETIME(unixepoch(${transactions.transaction_date}) + ${offset}, 'unixepoch')`,
        startDate,
        endDate,
      ),
    ];

    return db
      .select({
        id: categories.id,
        name: categories.name,
        type: categories.type,
        total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
        budgetId: budgets.id,
        budgetAmount: sql<number>`COALESCE(${budgets.amount}, 0)`,
        prevBudgetId: budgets.prev_budget_id,
      })
      .from(categories)
      .leftJoin(transactions, and(...whereConditions))
      .leftJoin(
        budgets,
        and(
          eq(categories.id, budgets.category_id),
          eq(sql`${month}`, budgets.month),
          eq(sql`${year}`, budgets.year),
          eq(budgets.isActive, true),
        ),
      )
      .where(
        or(
          inArray(categories.type, [
            CategoryTypes.EXPENSE,
            CategoryTypes.INCOME,
          ]),
          and(
            eq(categories.type, CategoryTypes.TRANSFER),
            eq(categories.is_savings, true),
          ),
        ),
      )
      .groupBy(categories.id);
  }, [db, month, year, startDate, endDate, offset]);

  const result = useLiveQuery(query, [month, year, update]);

  return {
    data: result.data ?? [],
    isLoading: !result.data && !result.error,
    error: result.error,
  };
}
