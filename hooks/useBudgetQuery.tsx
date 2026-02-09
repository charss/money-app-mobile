import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useDatabase from "./useDatabase";
import { useMemo } from "react";
import { and, eq, inArray, or, sql } from "drizzle-orm";
import {
  budgetItems,
  budgetPlans,
  categories,
  transactions,
} from "@/db/schema";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { CategoryTypes } from "@/types/CategoryTypes";

export function useBudgetQuery(selectedPlanId: string | null) {
  const db = useDatabase();
  const { update } = useDateBudgetStore();

  const query = useMemo(() => {
    if (!selectedPlanId) return null;


    return (
      db
        .select({
          id: categories.id,
          name: categories.name,
          type: categories.type,
          total: sql<number>`COALESCE(
          (SELECT SUM(${transactions.amount}) 
           FROM ${transactions} 
           WHERE ${transactions.category_id} = ${categories.id} 
           AND (
            ${transactions.plan_id} = ${selectedPlanId}
            OR 
            (${transactions.plan_id} IS NULL AND DATE(${transactions.transaction_date}) BETWEEN 
              (SELECT ${budgetPlans.startDate} FROM ${budgetPlans} WHERE ${budgetPlans.id} = ${selectedPlanId})
                AND 
              (SELECT ${budgetPlans.endDate} FROM ${budgetPlans} WHERE ${budgetPlans.id} = ${selectedPlanId})
             )
           )
          ), 0)`,
          planId: sql<string>`${selectedPlanId}`,
          itemId: budgetItems.id,
          budgetAmount: sql<number>`COALESCE(${budgetItems.amount}, 0)`,
        })
        .from(categories)
        .leftJoin(
          budgetItems,
          and(
            eq(budgetItems.categoryId, categories.id),
            eq(budgetItems.planId, selectedPlanId),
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
        .groupBy(categories.id)
    );
  }, [db, selectedPlanId, update]);

  // Execute the live query
  // Fallback to an empty query if no plan is selected to avoid Drizzle errors
  const fallbackQuery = db.select().from(categories).limit(0);
  const result = useLiveQuery(query || fallbackQuery, [selectedPlanId, update]);

  return {
    data: result.data,
    // isLoading is true only if data is undefined (fetching) and we actually have a plan to fetch for
    isLoading: result.data === undefined && !!selectedPlanId,
    error: result.error,
  };
}
