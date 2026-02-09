import { AccountType } from "@/types/AccountTypes";
import { create } from "zustand";

export interface AccountMenuData {
  id: string;
  name: string;
  account_type: AccountType;
  balance: number;
  credit_limit: number;
  owed: number;
  total_debt: number;
  goal: number;
  target_date: string | null;
  is_fave_account: boolean | null;
}

export interface TransactionMenuData {
  id: string;
  type: string;
  accountId: string;
  categoryId: string;
  amount: number;
  planId: string | null;
}

export interface NumpadSheetData {
  inputTitle: string;
  defaultValue: number;
  onSubmit: (value: number) => void;
}

export interface NewTransactionData {
  isEdit?: boolean;
}

export interface DatePickerData {
  title: string;
  initialDate: string;
  onConfirm: (date: string) => void;
}

interface ProfileData {
  userId: string;
  username: string;
}
interface SettingsData {
  theme: "light" | "dark";
}

type BottomSheetPayload =
  | { type: "ACCOUNT_MENU"; data: AccountMenuData }
  | { type: "CATEGORY_MENU"; data: undefined }
  | { type: "TRANSACTION_MENU"; data: TransactionMenuData }
  | { type: "DATE_PERIOD_MENU"; data: undefined }
  | { type: "ACCOUNT_TYPE_DRAWER"; data: undefined }
  | { type: "CATEGORY_TYPE_DRAWER"; data: undefined }
  | { type: "PROFILE"; data: ProfileData }
  | { type: "SETTINGS"; data: SettingsData }
  | { type: "ACCOUNT_SELECTION"; data: undefined }
  | { type: "NEW_TRANSACTION"; data: NewTransactionData }
  | { type: "NUMPAD"; data: NumpadSheetData }
  | { type: "DATE_PICKER"; data: DatePickerData }
  | { type: null; data: null };

type ModalPayload =
  | { type: "ACCOUNT_SELECTION" }
  | { type: "CATEGORY_SELECTION" }
  | { type: "TRANSFER_SELECTION" }
  | { type: "PLAN_SELECTION" }
  | { type: null };

interface BottomSheetState {
  payload: BottomSheetPayload;
  modalPayload: ModalPayload;
  isOpen: boolean;
  isModalOpen: boolean;
  snapPoints: (string | number)[] | undefined;
  openSheet: <T extends Exclude<BottomSheetPayload["type"], null>>(
    type: T,
    data?: Extract<BottomSheetPayload, { type: T }>["data"],
  ) => void;

  openModal: (type: Exclude<ModalPayload["type"], null>) => void;
  setSnapPoints: (snaps: (string | number)[] | undefined) => void;
  closeSheet: () => void;
  closeModal: () => void;
}

export const useBottomSheetStore = create<BottomSheetState>((set) => ({
  payload: { type: null, data: null },
  modalPayload: { type: null },
  isOpen: false,
  snapPoints: undefined,
  isModalOpen: false,

  openSheet: (type, data) =>
    set({
      payload: { type, data } as any,
      isOpen: true,
      snapPoints: undefined,
    }),

  openModal: (type) => set({ modalPayload: { type }, isModalOpen: true }),
  setSnapPoints: (snapPoints) => set({ snapPoints }),
  closeSheet: () =>
    set({
      payload: { type: null, data: null },
      isOpen: false,
      snapPoints: undefined,
    }),
  closeModal: () => set({ isModalOpen: false, modalPayload: { type: null } }),
}));
