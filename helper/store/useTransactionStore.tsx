import { ActiveAccount } from "@/types/AccountTypes";
import {
  ActiveCategory,
  CategorySummary,
  CategoryTypes,
} from "@/types/CategoryTypes";
import { create } from "zustand";
import { prepareTransactionDate } from "../dateUtil";
import { TransactionRow } from "@/types/TransactionTypes";

interface TransactionState {
  id: string | null;
  setId: (newId: string) => void;
  amount: number;
  setAmount: (newAmount: number) => void;
  account: ActiveAccount | null;
  setAccount: (newAccount: ActiveAccount) => void;
  category: ActiveCategory | null;
  setCategory: (newCategory: ActiveCategory) => void;
  type: CategoryTypes;
  setType: (newType: CategoryTypes) => void;
  description: string | null;
  setDescription: (desc: string) => void;
  transactionDate: string;
  setTransactionDate: (date: string) => void;
  plan: string | null;
  setPlan: (newPlan: string | null) => void;

  shouldFocusComment: boolean;
  triggerFocus: () => void;
  resetFocus: () => void;

  initializeNew: (categoryItem: CategorySummary, dateParams: any) => void;
  initializeTransfer: (account: ActiveAccount, dateParams: any) => void;
  reset: () => void;
  initializeEdit: (item: TransactionRow) => void;
}

const initialState = {
  amount: 0.0,
  account: null,
  category: null,
  type: CategoryTypes.EXPENSE,
  description: null,
  plan: null,
};

const useTransactionStore = create<TransactionState>((set) => ({
  id: null,
  setId: (newId) => set({ id: newId }),
  amount: 0.0,
  setAmount: (newAmount) => set({ amount: newAmount }),
  account: null,
  setAccount: (newAccount) => set({ account: newAccount }),
  category: null,
  setCategory: (newCategory) => set({ category: newCategory }),
  type: CategoryTypes.EXPENSE,
  setType: (newType) => set({ type: newType }),
  description: null,
  setDescription: (desc: string) => set({ description: desc }),
  transactionDate: new Date().toISOString(),
  setTransactionDate: (date) => set({ transactionDate: date }),
  plan: null,
  setPlan: (newPlan: string | null) => set({ plan: newPlan }),

  shouldFocusComment: false,
  triggerFocus: () => set({ shouldFocusComment: true }),
  resetFocus: () => set({ shouldFocusComment: false }),

  initializeNew: (item, { dateStatus, startDate, endDate }) => {
    set({
      ...initialState,
      id: null,
      account: {
        id: item.latestAccountId,
        name: item.latestAccount,
        balance: item.latestAccountBalance,
      },
      category: {
        id: item.id,
        name: item.name,
        type: item.type,
        transferAccId: item.transferAccId,
      },
      description: "",
      type: item.type,
      transactionDate: prepareTransactionDate(
        dateStatus,
        undefined,
        startDate,
        endDate,
      ),
      plan: null,
    });
  },
  initializeTransfer: (
    account: ActiveAccount,
    { dateStatus, startDate, endDate },
  ) => {
    set({
      ...initialState,
      id: null,
      type: CategoryTypes.TRANSFER,
      account: account,
      description: "",
      transactionDate: prepareTransactionDate(
        dateStatus,
        undefined,
        startDate,
        endDate,
      ),
    });
  },
  initializeEdit: (item) => {
    console.log("IN STORE", item);
    set({
      id: item.id,
      amount: item.amount,
      type: item.type,
      description: item.description ?? "",
      transactionDate: item.transactionDate,
      account: {
        id: item.accountId,
        name: item.accountName,
        balance: null,
      },
      category: {
        id: item.categoryId,
        name: item.categoryName,
        type: item.type,
        transferAccId: item.transferAccId ?? null,
      },
      plan: item.planId,
    });
  },

  reset: () =>
    set({
      ...initialState,
    }),
}));

export default useTransactionStore;
