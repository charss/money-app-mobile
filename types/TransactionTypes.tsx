import { CategoryTypes } from "./CategoryTypes";

export interface TransactionRow {
  id: string;
  amount: number;
  accountId: string;
  accountName: string | null;
  categoryId: string;
  categoryName: string;
  type: CategoryTypes;
  description: string | null;
  transactionDate: string;
  transferAccId: string | null;
  planId: string | null;
}
