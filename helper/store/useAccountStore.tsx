import { AccountRow, AccountType } from "@/types/AccountTypes";
import { create } from "zustand";

interface AccountStore {
  account: AccountRow;
  setAccount: (account: AccountRow) => void;

  updateField: (
    field: keyof AccountRow,
    value: string | number | boolean | null,
  ) => void;

  changeType: () => void;
  reset: () => void;
  activeTab: AccountType;
  setActiveTab: (newActiveTab: AccountType) => void;
}

export const useAccountStore = create<AccountStore>((set, get) => ({
  account: {
    id: "",
    name: "",
    account_type: AccountType.regular,

    balance: 0,
    credit_limit: 0,

    owed: 0,
    total_debt: 0,

    goal: 0,

    is_fave_account: false,
    is_archive: false,
    target_date: null,
  },

  setAccount: (account) => set({ account }),

  updateField: (field, value) =>
    set((state) => ({
      account: { ...state.account, [field]: value },
    })),

  reset: () =>
    set({
      account: {
        id: "",
        name: "",
        account_type: get().activeTab,

        balance: 0,
        credit_limit: 0,

        owed: 0,
        total_debt: 0,

        goal: 0,

        is_fave_account: false,
        is_archive: false,
        target_date: null,
      },
    }),

  changeType: () =>
    set((state) => ({
      account: {
        ...state.account,
        balance: 0,
        credit_limit: 0,
        owed: 0,
        total_debt: 0,
        goal: 0,
      },
    })),

  activeTab: AccountType.regular,
  setActiveTab: (newActiveTab) => set({ activeTab: newActiveTab }),
}));
