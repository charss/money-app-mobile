import { ActiveAccount } from "@/types/AccountTypes";
import { ActiveCategory } from "@/types/CategoryTypes";
import { create } from "zustand";

interface TransactionState {
  id: string | null;
  setId: (newId: string) => void;
  amount: number;
  setAmount: (newAmount: number) => void;
  account: ActiveAccount | null;
  setAccount: (newAccount: ActiveAccount) => void;
  category: ActiveCategory | null;
  setCategory: (newCategory: ActiveCategory) => void;
  type: string | null;
  setType: (newType: string) => void;
  description: string | null;
  setDescription: (desc: string) => void;
  transactionDate: string;
  setTransactionDate: (date: string) => void;

  shouldFocusComment: boolean;
  triggerFocus: () => void;
  resetFocus: () => void;
}

const useTransactionStore = create<TransactionState>((set) => ({
  id: null,
  setId: (newId) => set({ id: newId }),
  amount: 0.0,
  setAmount: (newAmount) => set({ amount: newAmount }),
  account: null,
  setAccount: (newAccount) => set({ account: newAccount }),
  category: null,
  setCategory: (newCategory) => set({ category: newCategory }),
  type: "",
  setType: (newType) => set({ type: newType }),
  description: null,
  setDescription: (desc: string) => set({ description: desc }),
  transactionDate: new Date().toISOString(),
  setTransactionDate: (date) => set({ transactionDate: date }),

  shouldFocusComment: false,
  triggerFocus: () => set({ shouldFocusComment: true }),
  resetFocus: () => set({ shouldFocusComment: false }),
}));

export default useTransactionStore;
