import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../src/auth/AuthContext";

export default function AuthLayout() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Redirect href="/(tabs)/feed" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}
