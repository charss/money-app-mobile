export type ActiveCategory = {
  id: string;
  name: string;
  type: CategoryTypes;
  transferAccId: string | null;
};

export interface CategorySummary {
  id: string;
  name: string;
  type: CategoryTypes;
  latestAccountId: string | null;
  latestAccount: string | null;
  latestAccountBalance: number | null;
  transferAccId: string | null;
  total: string;
  isArchive: boolean
  _updated_at: string | null;
}

export enum CategoryTypes {
  EXPENSE = "expense",
  INCOME = "income",
  SYSTEM = "system",
  TRANSFER = "transfer",
}

export interface CategoryRow {
  id: string;
  name: string;
  type: CategoryTypes;
  isArchive: boolean;
}
