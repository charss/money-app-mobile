import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import React, { useEffect, useRef } from "react";
import AccountsSelectionModal from "./Modal/AccountsSelectionModal";
import CategoriesSelectionModal from "./Modal/CategoriesSelectionModal";
import TransferAccountModal from "./Modal/TransferSelectionModal";

export default function GlobalModalManager() {
  const modalRef = useRef<BottomSheetModal>(null);
  const { isModalOpen, modalPayload } = useBottomSheetStore();

  useEffect(() => {
    if (isModalOpen) {
      modalRef.current?.present();
    } else {
      modalRef.current?.dismiss();
    }
  }, [isModalOpen]);

  const renderContent = () => {
    switch (modalPayload.type) {
      case "ACCOUNT_SELECTION":
        return <AccountsSelectionModal />;
      case "CATEGORY_SELECTION":
        return <CategoriesSelectionModal />;
      case "TRANSFER_SELECTION":
        return <TransferAccountModal />;
      default:
        return null;
    }
  };

  return <>{renderContent()}</>;
}
