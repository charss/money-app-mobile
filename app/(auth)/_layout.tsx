import { Slot, Redirect } from "expo-router";
import { useAuthStore } from "@/helper/store/useAuthStore";
import LoadingScreen from "@/components/LoadingScreen";

export default function AuthLayout() {
  const { user, loading } = useAuthStore();

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  if (loading) {
    return <LoadingScreen />;
  }

  return <Slot />;
}
