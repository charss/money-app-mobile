import { useBottomSheetStore } from "@/helper/store/useBottomSheetStore";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import React, { useEffect, useMemo, useRef } from "react";
import AccountMenu from "./BottomSheet/AccountMenu";
import AccountTypeDrawer from "./BottomSheet/AccountTypeDrawer";
import CategoryMenu from "./BottomSheet/CategoryMenu";
import CategoryTypeDrawer from "./BottomSheet/CategoryTypeDrawer";
import DatePeriodMenu from "./BottomSheet/DatePeriodMenu";
import NewTransactionSheet from "./BottomSheet/NewTransaction";
import NumpadSheet from "./BottomSheet/NumpadSheet";
import TransactionMenu from "./BottomSheet/TransactionMenu";
import { BackHandler } from "react-native";
import DatePicker from "./BottomSheet/DatePicker";

export const GlobalBottomSheet = () => {
  const { payload, isOpen, snapPoints, closeSheet } = useBottomSheetStore();
  const sheetRef = useRef<BottomSheet>(null);

  useEffect(() => {
    const handleBackPress = () => {
      if (isOpen) {
        closeSheet();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );
    return () => backHandler.remove();
  }, [isOpen, closeSheet]);

  useEffect(() => {
    if (isOpen) sheetRef.current?.snapToIndex(0);
    else sheetRef.current?.close();
  }, [isOpen]);

  const animationConfig = useMemo(
    () => ({
      duration: 250,
    }),
    [],
  );

  // Render content based on type
  const renderContent = () => {
    switch (payload.type) {
      case "ACCOUNT_MENU":
        return <AccountMenu />;
      case "CATEGORY_MENU":
        return <CategoryMenu />;
      case "DATE_PERIOD_MENU":
        return <DatePeriodMenu />;
      case "TRANSACTION_MENU":
        return <TransactionMenu />;

      case "ACCOUNT_TYPE_DRAWER":
        return <AccountTypeDrawer />;
      case "CATEGORY_TYPE_DRAWER":
        return <CategoryTypeDrawer />;

      case "NEW_TRANSACTION":
      case "ACCOUNT_SELECTION":
        return <NewTransactionSheet />;
      case "NUMPAD":
        return <NumpadSheet />;
      case "DATE_PICKER":
        return <DatePicker />;
      default:
        return null;
    }
  };

  return (
    <BottomSheet
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={snapPoints === undefined}
      enablePanDownToClose
      animationConfigs={animationConfig}
      onClose={closeSheet}
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
        />
      )}
    >
      {renderContent()}
    </BottomSheet>
  );
};
