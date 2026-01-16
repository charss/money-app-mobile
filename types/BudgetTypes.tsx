import { useBudgetQuery } from "@/hooks/useBudgetQuery";

export type BudgetQueryResult = ReturnType<typeof useBudgetQuery>['data'][number]