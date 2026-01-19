import AccountMenuSheet from "@/components/ActionSheets/AccountMenuSheet";
import AccountsDrawerSheet from "@/components/ActionSheets/AccountsDrawerSheet";
import AccountTypeDrawerSheet from "@/components/ActionSheets/AccountTypeDrawerSheet";
import BudgetSheet from "@/components/ActionSheets/BudgetSheet";
import CategoriesDrawerSheet from "@/components/ActionSheets/CategoriesDrawerSheet";
import CategoryMenuSheet from "@/components/ActionSheets/CategoryMenuSheet";
import CategoryTypeDrawerSheet from "@/components/ActionSheets/CategoryTypeDrawerSheet";
import DatePeriodMenuSheet from "@/components/ActionSheets/DatePeriodMenuSheet";
import ExampleSheet from "@/components/ActionSheets/ExampleSheet";
import NewTransactionSheet from "@/components/ActionSheets/NewTransactionSheet";
import NumpadSheet from "@/components/ActionSheets/NumpadSheet";
import TransactionMenuSheet from "@/components/ActionSheets/TransactionMenuSheet";
import { registerSheet, SheetDefinition } from "react-native-actions-sheet";

registerSheet("example-sheet", ExampleSheet);
registerSheet("new-transaction-sheet", NewTransactionSheet);
registerSheet("categories-drawer-sheet", CategoriesDrawerSheet);
registerSheet("accounts-drawer-sheet", AccountsDrawerSheet);
registerSheet("account-menu-sheet", AccountMenuSheet);
registerSheet("date-period-menu-sheet", DatePeriodMenuSheet);
registerSheet("transaction-menu-sheet", TransactionMenuSheet);
registerSheet("budget-sheet", BudgetSheet);
registerSheet("category-menu-sheet", CategoryMenuSheet);
registerSheet("account-type-drawer-sheet", AccountTypeDrawerSheet);
registerSheet("category-type-drawer-sheet", CategoryTypeDrawerSheet);
registerSheet("numpad-sheet", NumpadSheet);

// We extend some of the types here to give us great intellisense
// across the app for all registered sheets.
declare module "react-native-actions-sheet" {
  interface Sheets {
    "example-sheet": SheetDefinition;
    "new-transaction-sheet": SheetDefinition;
    "categories-drawer-sheet": SheetDefinition;
    "accounts-drawer-sheet": SheetDefinition;
    "account-menu-sheet": SheetDefinition<{
      payload: {
        id: string;
      };
    }>;
    "category-menu-sheet": SheetDefinition<{
      payload: {
        id: string;
      };
    }>;
    "date-period-menu-sheet": SheetDefinition;
    "transaction-menu-sheet": SheetDefinition<{
      payload: {
        id: string;
        type: string;
        accountId: string;
        categoryId: string;
        amount: number;
      };
    }>;
    "budget-sheet": SheetDefinition<{
      payload: {
        categoryId: string;
        name: string;
        budgetAmount: number;
        budgetId: string | null;
      };
    }>;
    "account-type-drawer-sheet": SheetDefinition;
    "category-type-drawer-sheet": SheetDefinition;
    "numpad-sheet": SheetDefinition<{
      payload: {
        inputTitle: string;
        onSubmit: (value: number) => void;
      };
    }>;
  }
}

export {};
