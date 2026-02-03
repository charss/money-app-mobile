import { db } from ".";
import { budgetItems, budgetPlans, budgets } from "./schema";

export async function migrateToBudgetPlanSystem() {
  console.log("🚀 Starting split migration...");

  const oldEntries = await db.select().from(budgets);
  const planCache: Record<string, string> = {};
  
  // Get current month/year to set the "Active" plan automatically
  const now = new Date();
  const currentPlanKey = `${now.getFullYear()}-${now.getMonth() + 1}`;

  for (const entry of oldEntries) {
    const planKey = `${entry.year}-${entry.month}`;
    let currentPlanId: string;

    if (!planCache[planKey]) {
      const monthStr = String(entry.month).padStart(2, '0');
      const start = `${entry.year}-${monthStr}-01`;
      const lastDay = new Date(entry.year, entry.month, 0); 
      const lastDayDate = String(lastDay.getDate()).padStart(2, '0');
      const end = `${entry.year}-${monthStr}-${lastDayDate}`;

      const isPlanActive = planKey === currentPlanKey;

      const [newPlan] = await db.insert(budgetPlans).values({
        name: `${new Date(entry.year, entry.month - 1).toLocaleString('default', { month: 'long' })} ${entry.year}`,
        startDate: start,
        endDate: end,
        isActive: isPlanActive, 
      }).returning({ id: budgetPlans.id });

      currentPlanId = newPlan.id;
      planCache[planKey] = currentPlanId;
    } else {
      currentPlanId = planCache[planKey];
    }

    await db.insert(budgetItems).values({
      planId: currentPlanId,
      categoryId: entry.category_id,
      amount: entry.amount,
    });
  }
  console.log("✅ Migration finished.");
}