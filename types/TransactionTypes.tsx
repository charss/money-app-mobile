import { CategoryTypes } from "./CategoryTypes";

export interface TransactionRow {
  id: string;
  amount: number;
  accountId: string;
  accountName: string | null;
  categoryId: string;
  categoryName: string | null;
  type: CategoryTypes | null;
  description: string | null;
  transactionDate: string;
}
