import { AccountRow, AccountType } from "@/types/AccountTypes";
import { create } from "zustand";

interface AccountStore {
  account: AccountRow;
  setAccount: (account: AccountRow) => void;

  updateField: (
    field: keyof AccountRow,
    value: string | number | boolean
  ) => void;

  changeType: () => void;
  reset: () => void;
}

export const useAccountStore = create<AccountStore>((set) => ({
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
        account_type: AccountType.regular,

        balance: 0,
        credit_limit: 0,

        owed: 0,
        total_debt: 0,

        goal: 0,

        is_fave_account: false,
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
}));
