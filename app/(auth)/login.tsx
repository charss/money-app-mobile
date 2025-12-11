import { useAuthStore } from "@/helper/store/useAuthStore";
import useDatabase from "@/hooks/useDatabase";
import { Button, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const db = useDatabase();
  const { login } = useAuthStore();

  const handleLogin = () => login(db);

  return (
    <SafeAreaView>
      <Text className="text-2xl mb-4">Login</Text>
      <Button title="Login with Keycloak" onPress={handleLogin} />
    </SafeAreaView>
  );
}
