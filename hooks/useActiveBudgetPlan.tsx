import { useMemo } from "react";
import { useDateBudgetStore } from "@/helper/store/useDateBudgetStore";
import useDatabase from "./useDatabase";
import { budgetPlans } from "@/db/schema";
import { asc } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

export function useActivePlan() {
  const db = useDatabase();
  const { selectedPlanId } = useDateBudgetStore();
  const today = new Date().toISOString().split("T")[0];

  const plansQuery = useMemo(() => {
    return db.select().from(budgetPlans).orderBy(asc(budgetPlans.startDate));
  }, [db]);

  const result = useLiveQuery(plansQuery);

  const rawPlans = useMemo(() => result.data || [], [result.data]);
  const isPlansLoading = result.data === undefined;

  const navPlans = useMemo(() => {
    return rawPlans.filter((p) => p.endDate >= today);
  }, [rawPlans, today]);

  const activePlan = useMemo(() => {
    if (rawPlans.length === 0) return null;

    if (selectedPlanId) {
      const found = rawPlans.find((p) => p.id === selectedPlanId);
      if (found) return found;
    }

    const currentMatch = navPlans.find(
      (p) => today >= p.startDate && today <= p.endDate,
    );

    return currentMatch || navPlans[0] || null;
  }, [rawPlans, navPlans, selectedPlanId, today]);

  const isPastPlan = useMemo(() => {
    if (!activePlan) return false;
    return activePlan.endDate < today;
  }, [activePlan, today]);

  return {
    activePlan,
    allPlans: navPlans,
    currentIndex: navPlans.findIndex((p) => p.id === activePlan?.id),
    isPastPlan,
    isPlansLoading,
    error: result.error,
  };
}
