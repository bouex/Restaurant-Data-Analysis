import { Redirect, Tabs } from "expo-router";
import { Text } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { colors } from "../../src/theme";

function TabIcon({ symbol }: { symbol: string }) {
  return <Text style={{ fontSize: 20 }}>{symbol}</Text>;
}

export default function TabsLayout() {
  const { user, loading } = useAuth();
  if (!loading && !user) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, headerShown: true }}>
      <Tabs.Screen name="feed" options={{ title: "Feed", tabBarIcon: () => <TabIcon symbol="📰" /> }} />
      <Tabs.Screen name="search" options={{ title: "Search", tabBarIcon: () => <TabIcon symbol="🔍" /> }} />
      <Tabs.Screen name="my-list" options={{ title: "My List", tabBarIcon: () => <TabIcon symbol="📋" /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: () => <TabIcon symbol="👤" /> }} />
    </Tabs>
  );
}
