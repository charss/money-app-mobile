import { useLocalSearchParams } from "expo-router";
import NewAccountModal from "./modal/newAccount";
import NewCategoryModal from "./modal/newCategory";

export default function Modal() {
  const { type } = useLocalSearchParams();

  console.log(type);
  if (type === "newAccount") {
    return <NewAccountModal />;
  } else if (type === "newCategory") {
    return <NewCategoryModal />;
  }
}
