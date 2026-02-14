export type ActiveAccount = {
  id: string | null;
  name: string | null;
  balance: number | null;
};

export enum AccountType {
  regular = "regular",
  debt = "debt",
  savings = "savings",
}

export interface AccountRow {
  id: string;
  name: string;
  account_type: AccountType;

  // Regular fields
  balance: number;
  credit_limit: number;

  // Debt fields
  owed: number;
  total_debt: number;

  // Savings fields
  goal: number;

  target_date: string | null;
  is_archive: boolean;

  // Optional metadata
  is_fave_account: boolean;
}
