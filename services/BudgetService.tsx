import * as schema from "@/db/schema";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import { eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const newBudget = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  newBudget: schema.NewBudget
) => {
  try {
    // if (newBudget.amount === 0) {
    //   console.log("AMOUNT IS 0")
    //   return
    // }
    let prevBudget = null;

    if (newBudget.prev_budget_id) {
      prevBudget = await db
        .update(schema.budgets)
        .set({ isActive: null })
        .where(eq(schema.budgets.id, newBudget.prev_budget_id))
        .returning();
    }

    await db.insert(schema.budgets).values({
      category_id: newBudget.category_id,
      amount: newBudget.amount,
      month: newBudget.month,
      year: newBudget.year,
      prev_budget_id: prevBudget ? prevBudget[0].id : null,
      isActive: true,
    });
  } catch (err) {
    console.error(err);
  }
};
