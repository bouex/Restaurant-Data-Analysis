import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/auth/AuthContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="restaurant/[id]" options={{ headerShown: true, title: "Restaurant" }} />
        <Stack.Screen name="rank/[restaurantId]" options={{ headerShown: true, title: "Rank it" }} />
        <Stack.Screen name="user/[id]" options={{ headerShown: true, title: "Profile" }} />
        <Stack.Screen name="add-restaurant" options={{ headerShown: true, title: "Add a place", presentation: "modal" }} />
      </Stack>
    </AuthProvider>
  );
}
