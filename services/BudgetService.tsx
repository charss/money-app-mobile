import * as schema from "@/db/schema";
import { UpsertBudgetDTO } from "@/types/BudgetTypes";
import { and, eq } from "drizzle-orm";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

export const upsertBudget = async (
  db: ExpoSQLiteDatabase<typeof schema>,
  data: UpsertBudgetDTO,
) => {
  try {
    let activePlanId = data.planId;

    if (!activePlanId) {
      const monthStr = String(data.month).padStart(2, "0");
      const start = `${data.year}-${monthStr}-01`;
      const lastDay = new Date(data.year, data.month, 0);
      const end = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, "0")}-${String(lastDay.getDate()).padStart(2, "0")}`;

      const defaultName = `${new Date(data.year, data.month - 1).toLocaleString("default", { month: "long" })} ${data.year}`;
      const finalName = data.name || defaultName;

      const [newPlan] = await db
        .insert(schema.budgetPlans)
        .values({
          name: finalName,
          startDate: start,
          endDate: end,
          isActive: true,
        })
        .returning({ id: schema.budgetPlans.id });

      activePlanId = newPlan.id;
    }

    if (data.itemId) {
      return await db
        .update(schema.budgetItems)
        .set({ amount: data.amount })
        .where(eq(schema.budgetItems.id, data.itemId));
    }
    const existing = await db
      .select()
      .from(schema.budgetItems)
      .where(
        and(
          eq(schema.budgetItems.planId, activePlanId),
          eq(schema.budgetItems.categoryId, data.categoryId),
        ),
      );

    if (existing.length > 0) {
      return await db
        .update(schema.budgetItems)
        .set({ amount: data.amount })
        .where(eq(schema.budgetItems.id, existing[0].id));
    }

    return await db.insert(schema.budgetItems).values({
      planId: activePlanId,
      categoryId: data.categoryId,
      amount: data.amount,
    });
  } catch (err) {
    console.error(err);
  }
};

export async function createBudgetPlan(
  db: ExpoSQLiteDatabase<typeof schema>,
  data: schema.NewBudgetPlan,
) {
  try {
    const result = await db
      .insert(schema.budgetPlans)
      .values({
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        isActive: data.isActive ?? false,
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Failed to create budget plan:", error);
    throw error;
  }
}

export async function deleteBudgetPlan(
  db: ExpoSQLiteDatabase<typeof schema>,
  budgetId: string,
) {
  try {
    await db
      .delete(schema.budgetPlans)
      .where(eq(schema.budgetPlans.id, budgetId));
  } catch (err) {
    console.error("Failed to delete budget plan:", err);
  }
}
