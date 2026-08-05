import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { ActivityEvent } from "../../src/api/types";
import { Avatar } from "../../src/components/Avatar";
import { EmptyState } from "../../src/components/EmptyState";
import { colors, radius, shadow, spacing } from "../../src/theme";

function describe(event: ActivityEvent): string {
  if (event.type === "RANKED_RESTAURANT") {
    return `ranked ${event.restaurant?.name ?? "a restaurant"}`;
  }
  return `started following ${event.targetUser?.name ?? "someone"}`;
}

export default function Feed() {
  const router = useRouter();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      api
        .feed()
        .then(({ events: data }) => !cancelled && setEvents(data))
        .finally(() => !cancelled && setLoading(false));
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        emoji="👋"
        title="No activity yet"
        subtitle="Follow people from their profile to see what they're ranking."
      />
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ paddingVertical: spacing.lg }}
      data={events}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.row}
          onPress={() => {
            if (item.type === "RANKED_RESTAURANT" && item.restaurant) {
              router.push(`/restaurant/${item.restaurant.id}`);
            } else {
              router.push(`/user/${item.actorId}`);
            }
          }}
        >
          <Avatar name={item.actor.name} photoUrl={item.actor.avatarUrl} size={40} />
          <Text style={styles.text}>
            <Text style={styles.name}>{item.actor.name}</Text> {describe(item)}
          </Text>
          {item.type === "RANKED_RESTAURANT" && <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />}
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    ...shadow.sm,
  },
  text: { flex: 1, fontSize: 15, color: colors.text, lineHeight: 20 },
  name: { fontWeight: "700" },
});
