import {
  AccountMenuData,
  DatePickerData,
  NewTransactionData,
  NumpadSheetData,
  TransactionMenuData,
  useBottomSheetStore,
} from "@/helper/store/useBottomSheetStore";

export const useSheetActions = () => {
  const { openSheet, openModal, closeSheet, closeModal } =
    useBottomSheetStore();

  const openAccountMenu = (data: AccountMenuData) =>
    openSheet("ACCOUNT_MENU", data);

  const openTransactionMenu = (data: TransactionMenuData) =>
    openSheet("TRANSACTION_MENU", data);

  const openNewTransaction = (data: NewTransactionData = { isEdit: false }) =>
    openSheet("NEW_TRANSACTION", { isEdit: false, ...data });

  const openAccountTypeDrawer = () => openSheet("ACCOUNT_TYPE_DRAWER");
  const openCategoryTypeDrawer = () => openSheet("CATEGORY_TYPE_DRAWER");
  const openNumpad = (data: NumpadSheetData) => openSheet("NUMPAD", data);
  const openDateMenu = () => openSheet("DATE_PERIOD_MENU");
  const openCategoryMenu = () => openSheet("CATEGORY_MENU");
  const openDatePicker = (data: DatePickerData) => openSheet("DATE_PICKER", data);

  const openAccountsSelection = () => openModal("ACCOUNT_SELECTION");
  const openCategoriesSelection = () => openModal("CATEGORY_SELECTION");
  const openTransferSelection = () => openModal("TRANSFER_SELECTION");
  const openBudgetPlanSelection = () => openModal("PLAN_SELECTION");

  return {
    openAccountMenu,
    openCategoryMenu,
    openTransactionMenu,
    openDateMenu,
    openAccountTypeDrawer,
    openCategoryTypeDrawer,
    openNewTransaction,
    openNumpad,
    openDatePicker,

    openAccountsSelection,
    openCategoriesSelection,
    openTransferSelection,
    openBudgetPlanSelection,
    closeSheet,
    closeModal,
  };
};
