import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "" }} />
      <Stack.Screen
        name="budget"
        options={{
          title: "Budget",
        }}
      />
      <Stack.Screen
        name="valentine"
        options={{
          title: "Valentines",
        }}
      />
    </Stack>
  );
}
