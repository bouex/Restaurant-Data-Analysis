import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/auth/AuthContext";
import { colors } from "../src/theme";

const headerOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.bg },
  headerShadowVisible: false,
  headerTintColor: colors.primary,
  headerTitleStyle: { color: colors.text, fontWeight: "800" as const },
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="restaurant/[id]" options={{ ...headerOptions, title: "Restaurant" }} />
        <Stack.Screen name="rank/[restaurantId]" options={{ ...headerOptions, title: "Rank it" }} />
        <Stack.Screen name="user/[id]" options={{ ...headerOptions, title: "Profile" }} />
        <Stack.Screen
          name="add-restaurant"
          options={{ ...headerOptions, title: "Add a place", presentation: "modal" }}
        />
      </Stack>
    </AuthProvider>
  );
}
