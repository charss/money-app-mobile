import { useAuthStore } from "@/helper/store/useAuthStore";
import { Button, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const { login } = useAuthStore();

  return (
    <SafeAreaView>
      <Text className="text-2xl mb-4">Login</Text>
      <Button title="Login with Keycloak" onPress={login} />
    </SafeAreaView>
  );
}
