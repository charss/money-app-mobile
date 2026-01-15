import { getLocales } from "expo-localization";

export const CURRENCY = "₱";
// export const CURRENCY = getLocales()[0].currencySymbol
export const CATEGORY_TYPES = Object.freeze({
  EXPENSE: "Expense",
  INCOME: "Income",
});

export const CATEGORY_TYPE_LIST = Object.values(CATEGORY_TYPES);