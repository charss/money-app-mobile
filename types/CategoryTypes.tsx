export type ActiveCategory = {
  id: string;
  name: string;
  type: CategoryTypes;
};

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
}
