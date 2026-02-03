import { useLocalSearchParams } from "expo-router";
import NewAccountModal from "./modal/newAccount";
import NewCategoryModal from "./modal/newCategory";
import NewBudgetModal from "./modal/newBudget";
import BudgetHistoryModal from "./modal/budgetHistory";

export default function Modal() {
  const { type } = useLocalSearchParams();

  if (type === "newAccount") {
    return <NewAccountModal />;
  } else if (type === "newCategory") {
    return <NewCategoryModal />;
  } else if (type === "newBudget") {
    return <NewBudgetModal />;
  } else if (type === "budgetHistory") {
    return <BudgetHistoryModal />;
  }
}
