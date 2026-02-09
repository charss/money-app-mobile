import { useBudgetQuery } from "@/hooks/useBudgetQuery";

export type BudgetQueryResult = ReturnType<
  typeof useBudgetQuery
>["data"][number];

export interface UpsertBudgetDTO {
  amount: number;
  categoryId: string;
  month: number;
  year: number;
  name?: string;
  planId?: string | null;
  itemId?: string | null;
}

export enum BudgetTabTypes {
  past = "HISTORY",
  present = "CURRENT",
  future = "UPCOMING",
}